import { CommonModule } from "@angular/common";
import { Component, inject } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { ActivatedRoute, Router, RouterLink } from "@angular/router";
import { AuthService } from "../../services/auth.service";
import { LoginCredentials } from "../../models/user.model";

@Component({
  selector: "app-login",
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: "./login.html",
  styleUrl: "./login.css",
})
export class Login {
  private authService = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  credentials: LoginCredentials = {
    identifier: "",
    password: "",
    rememberMe: false,
  };

  showPassword = false;
  isLoading = false;
  errorMessage = "";
  successMessage = "";

  private returnUrl: string = "/cars";

  ngOnInit(): void {
    if (this.authService.isAuthenticated()) {
      this.router.navigate(["/cars"]);
      return;
    }
    this.returnUrl = this.route.snapshot.queryParams["returnUrl"] || "/cars";
  }

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  fillDemoCredentials(role: "admin" | "user"): void {
    if (role === "admin") {
      this.credentials.identifier = "admin@demo.com";
      this.credentials.password = "Password123";
    } else {
      this.credentials.identifier = "john@example.com";
      this.credentials.password = "Password123";
    }
    this.errorMessage = "";
  }

  onSubmit(): void {
    this.errorMessage = "";
    this.successMessage = "";

    if (!this.credentials.identifier || !this.credentials.password) {
      this.errorMessage = "Please enter both email/username and password.";
      return;
    }

    this.isLoading = true;

    this.authService.login(this.credentials).subscribe({
      next: (res) => {
        this.isLoading = false;
        this.successMessage = res.message || `Welcome back, ${res.user.name}!`;
        setTimeout(() => {
          this.router.navigateByUrl(this.returnUrl);
        }, 600);
      },
      error: (err: Error) => {
        this.isLoading = false;
        this.errorMessage = err.message || "Login failed. Please try again.";
      },
    });
  }
}
