import { CommonModule } from "@angular/common";
import { Component, inject } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { Router, RouterLink } from "@angular/router";
import { AuthService } from "../../services/auth.service";
import { SignupData } from "../../models/user.model";

@Component({
  selector: "app-signup",
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: "./signup.html",
  styleUrl: "./signup.css",
})
export class Signup {
  private authService = inject(AuthService);
  private router = inject(Router);

  signupData: SignupData = {
    name: "",
    email: "",
    username: "",
    password: "",
    confirmPassword: "",
    agreeTerms: false,
  };

  showPassword = false;
  showConfirmPassword = false;
  isLoading = false;
  errorMessage = "";
  successMessage = "";

  ngOnInit(): void {
    if (this.authService.isAuthenticated()) {
      this.router.navigate(["/cars"]);
    }
  }

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  toggleConfirmPasswordVisibility(): void {
    this.showConfirmPassword = !this.showConfirmPassword;
  }

  get passwordMismatch(): boolean {
    return (
      !!this.signupData.password &&
      !!this.signupData.confirmPassword &&
      this.signupData.password !== this.signupData.confirmPassword
    );
  }

  onSubmit(): void {
    this.errorMessage = "";
    this.successMessage = "";

    if (this.passwordMismatch) {
      this.errorMessage = "Passwords do not match.";
      return;
    }
    if (!this.signupData.agreeTerms) {
      this.errorMessage = "You must agree to the Terms and Conditions to proceed.";
      return;
    }

    this.isLoading = true;

    this.authService.register(this.signupData).subscribe({
      next: () => {
        // Auto-login after registration
        this.authService.login({
          identifier: this.signupData.email,
          password: this.signupData.password,
          rememberMe: true,
        }).subscribe({
          next: () => {
            this.isLoading = false;
            this.successMessage = "Account created! Redirecting...";
            setTimeout(() => this.router.navigate(["/cars"]), 800);
          },
          error: () => {
            this.isLoading = false;
            this.successMessage = "Account created! Please log in.";
            setTimeout(() => this.router.navigate(["/login"]), 1200);
          },
        });
      },
      error: (err: Error) => {
        this.isLoading = false;
        this.errorMessage = err.message || "Registration failed. Please try again.";
      },
    });
  }
}
