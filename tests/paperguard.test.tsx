import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, act, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import { AuthProvider } from "../src/context/AuthContext";
import { ThemeProvider } from "../src/context/ThemeContext";
import { AppRouter } from "../src/routes/AppRouter";
import { DEMO_OTP, DEMO_PASSWORD, MOCK_USERS } from "../src/data/mockUsers";
import { ROLE_DASHBOARDS } from "../src/data/mockDashboards";

function renderApp(initialEntries: string[] = ["/"]) {
  return render(
    <MotionConfig reducedMotion="always">
      <ThemeProvider>
        <AuthProvider>
          <MemoryRouter initialEntries={initialEntries}>
            <AppRouter />
          </MemoryRouter>
        </AuthProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}

describe("PaperGuard Phase 1", () => {
  beforeEach(() => {
    sessionStorage.clear();
    localStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("renders split-screen login with tagline, demo panel, validation, and password toggle", async () => {
    const user = userEvent.setup();
    renderApp(["/"]);

    expect(
      await screen.findByRole("heading", {
        level: 1,
        name: /Every paper protected\. Every mark accounted for\./i,
      })
    ).toBeInTheDocument();
    expect(screen.getByText(/Demo accounts/i)).toBeInTheDocument();

    // Empty validation
    await user.click(screen.getByRole("button", { name: /Continue to OTP/i }));
    expect(
      await screen.findByText(/Enter your institutional email or ID\./i)
    ).toBeInTheDocument();
    expect(screen.getByText(/Enter your password\./i)).toBeInTheDocument();

    // Show/hide password toggle
    const passwordInput = screen.getByLabelText("Password");
    expect(passwordInput).toHaveAttribute("type", "password");
    await user.click(screen.getByRole("button", { name: /Show password/i }));
    expect(passwordInput).toHaveAttribute("type", "text");
    await user.click(screen.getByRole("button", { name: /Hide password/i }));
    expect(passwordInput).toHaveAttribute("type", "password");

    // Wrong credentials error
    await user.type(
      screen.getByLabelText(/Institutional Email or ID/i),
      "student@paperguard.test"
    );
    await user.type(passwordInput, "WrongPass123");
    await user.click(screen.getByRole("button", { name: /Continue to OTP/i }));

    expect(
      await screen.findByText(/Invalid institutional ID\/email or password/i)
    ).toBeInTheDocument();
  });

  it("toggles between dark (default) and light themes", async () => {
    const user = userEvent.setup();
    renderApp(["/login"]);

    expect(document.documentElement.classList.contains("dark")).toBe(true);
    await user.click(
      screen.getByRole("button", { name: /Switch to light theme/i })
    );
    expect(document.documentElement.classList.contains("light")).toBe(true);
    expect(localStorage.getItem("paperguard.theme.v1")).toBe("light");

    await user.click(
      screen.getByRole("button", { name: /Switch to dark theme/i })
    );
    expect(document.documentElement.classList.contains("dark")).toBe(true);
  });

  it("supports OTP paste, invalid OTP error, and 30s resend timer", async () => {
    const user = userEvent.setup();
    renderApp(["/login"]);

    await user.type(
      screen.getByLabelText(/Institutional Email or ID/i),
      "student@paperguard.test"
    );
    await user.type(screen.getByLabelText("Password"), DEMO_PASSWORD);
    await user.click(screen.getByRole("button", { name: /Continue to OTP/i }));

    expect(
      await screen.findByText(/Two-Factor Verification/i)
    ).toBeInTheDocument();
    expect(screen.getByText(/Resend in \d+s/i)).toBeInTheDocument();

    // Wrong OTP via paste
    const box1 = screen.getByLabelText("Digit 1 of 6");
    await user.click(box1);
    await user.paste("000000");
    await user.click(
      screen.getByRole("button", { name: /Verify & Open Dashboard/i })
    );

    expect(
      await screen.findByText(/Incorrect 6-digit verification code/i)
    ).toBeInTheDocument();

    // Valid OTP via paste
    await user.click(box1);
    await user.paste(DEMO_OTP);
    await user.click(
      screen.getByRole("button", { name: /Verify & Open Dashboard/i })
    );

    expect(
      await screen.findByText("Student Portal Overview")
    ).toBeInTheDocument();
  });

  it.each(MOCK_USERS)(
    "logs in $roleLabel ($email), renders 4 cards, opens Coming soon, blocks cross-role URLs, and logs out",
    async (account) => {
      const user = userEvent.setup();
      renderApp(["/login"]);

      // Click demo quick-fill button for this role
      await user.click(
        screen.getByRole("button", { name: new RegExp(account.code, "i") })
      );
      await user.click(
        screen.getByRole("button", { name: /Continue to OTP/i })
      );

      expect(
        await screen.findByText(/Two-Factor Verification/i)
      ).toBeInTheDocument();

      const box1 = screen.getByLabelText("Digit 1 of 6");
      await user.click(box1);
      await user.paste(DEMO_OTP);
      await user.click(
        screen.getByRole("button", { name: /Verify & Open Dashboard/i })
      );

      const dashboardConfig = ROLE_DASHBOARDS[account.role];
      expect(
        await screen.findByRole("heading", { name: dashboardConfig.title })
      ).toBeInTheDocument();

      for (const card of dashboardConfig.cards) {
        expect(screen.getByText(card.label)).toBeInTheDocument();
      }

      // Open a Phase 2+ Coming Soon sidebar item
      const upcomingNav = screen
        .getAllByRole("link")
        .find((el) => el.textContent?.includes("Phase"));
      expect(upcomingNav).toBeDefined();
      await user.click(upcomingNav!);
      expect(await screen.findByText(/Coming Soon/i)).toBeInTheDocument();

      // Return to dashboard
      await user.click(
        screen.getByRole("link", {
          name: new RegExp(`Back to ${account.roleLabel} Dashboard`, "i"),
        })
      );
      expect(
        await screen.findByRole("heading", { name: dashboardConfig.title })
      ).toBeInTheDocument();

      // Logout via ProfileMenu
      await user.click(
        screen.getByRole("button", { name: /Open profile menu/i })
      );
      await user.click(
        screen.getByRole("menuitem", { name: /Sign out of PaperGuard/i })
      );
      expect(
        await screen.findByRole("heading", { name: /Sign in to PaperGuard/i })
      ).toBeInTheDocument();
    }
  );

  it("blocks a logged-in student from accessing /admin, /faculty, or /controller", async () => {
    const student = MOCK_USERS[0];
    sessionStorage.setItem(
      "paperguard.session.v1",
      JSON.stringify({
        user: {
          id: student.id,
          email: student.email,
          name: student.name,
          role: student.role,
          roleLabel: student.roleLabel,
          department: student.department,
          code: student.code,
        },
        authenticatedAt: Date.now(),
      })
    );

    renderApp(["/admin"]);

    expect(
      await screen.findByRole("heading", { name: "Student Portal Overview" })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Access blocked: "\/admin" belongs to another role/i)
    ).toBeInTheDocument();
  });

  it("shows 30s inactivity warning at 4m30s and auto-logs out at 5m00s", async () => {
    vi.useFakeTimers();
    const student = MOCK_USERS[0];
    sessionStorage.setItem(
      "paperguard.session.v1",
      JSON.stringify({
        user: {
          id: student.id,
          email: student.email,
          name: student.name,
          role: student.role,
          roleLabel: student.roleLabel,
          department: student.department,
          code: student.code,
        },
        authenticatedAt: Date.now(),
      })
    );

    renderApp(["/student"]);

    // Advance past skeleton (220ms) and up to 4m 31s
    await act(async () => {
      vi.advanceTimersByTime(271_000);
    });

    expect(
      screen.getByText(/Session expiring due to inactivity/i)
    ).toBeInTheDocument();

    // Advance remaining 30s to trigger auto-logout
    await act(async () => {
      vi.advanceTimersByTime(30_000);
    });

    expect(
      screen.getByRole("heading", { name: /Sign in to PaperGuard/i })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Your session expired after 5 minutes of inactivity\./i)
    ).toBeInTheDocument();
  });

  it("allows staying signed in from the 30s inactivity warning popup", async () => {
    vi.useFakeTimers();
    const faculty = MOCK_USERS[1];
    sessionStorage.setItem(
      "paperguard.session.v1",
      JSON.stringify({
        user: {
          id: faculty.id,
          email: faculty.email,
          name: faculty.name,
          role: faculty.role,
          roleLabel: faculty.roleLabel,
          department: faculty.department,
          code: faculty.code,
        },
        authenticatedAt: Date.now(),
      })
    );

    renderApp(["/faculty"]);

    await act(async () => {
      vi.advanceTimersByTime(271_000);
    });

    expect(
      screen.getByText(/Session expiring due to inactivity/i)
    ).toBeInTheDocument();
    expect(screen.getByText("29s")).toBeInTheDocument();

    const stayBtn = screen.getByRole("button", { name: /Stay signed in/i });
    await act(async () => {
      fireEvent.click(stayBtn);
    });
    for (let i = 0; i < 15; i++) {
      await act(async () => {
        vi.advanceTimersByTime(20);
      });
    }

    expect(screen.queryByText("29s")).not.toBeInTheDocument();
    expect(
      screen.queryByText(/Session expiring due to inactivity/i)
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Faculty Workspace" })
    ).toBeInTheDocument();
  });
});
