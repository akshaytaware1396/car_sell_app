import { CommonModule } from "@angular/common";
import { Component, inject, signal } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { Router, RouterLink } from "@angular/router";
import { AuthService } from "../../services/auth.service";
import { User } from "../../models/user.model";

@Component({
  selector: "app-profile",
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: "./profile.html",
  styleUrl: "./profile.css",
})
export class Profile {
  private authService = inject(AuthService);
  private router = inject(Router);

  readonly currentUser = this.authService.currentUser;

  // Edit Profile form
  profileForm = signal({
    name: "",
    email: "",
    username: "",
  });

  // Change Password form
  passwordForm = {
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  };

  activeTab = signal<"profile" | "password">("profile");
  isLoadingProfile = false;
  isLoadingPassword = false;
  profileSuccess = "";
  profileError = "";
  passwordSuccess = "";
  passwordError = "";
  showOldPassword = false;
  showNewPassword = false;

  ngOnInit(): void {
    if (!this.authService.isAuthenticated()) {
      this.router.navigate(["/login"], { queryParams: { returnUrl: "/profile" } });
      return;
    }
    const user = this.currentUser();
    if (user) {
      this.profileForm.set({
        name: user.name,
        email: user.email,
        username: user.username,
      });
    }
  }

  setTab(tab: "profile" | "password"): void {
    this.activeTab.set(tab);
    this.profileSuccess = "";
    this.profileError = "";
    this.passwordSuccess = "";
    this.passwordError = "";
  }

  onUpdateProfile(): void {
    this.profileError = "";
    this.profileSuccess = "";
    const user = this.currentUser();
    if (!user) return;

    const form = this.profileForm();
    if (!form.name || !form.email || !form.username) {
      this.profileError = "All fields are required.";
      return;
    }

    this.isLoadingProfile = true;
    this.authService.updateProfile(user.id, form).subscribe({
      next: () => {
        this.isLoadingProfile = false;
        this.profileSuccess = "Profile updated successfully!";
      },
      error: (err: Error) => {
        this.isLoadingProfile = false;
        this.profileError = err.message;
      },
    });
  }

  onChangePassword(): void {
    this.passwordError = "";
    this.passwordSuccess = "";

    if (!this.passwordForm.oldPassword || !this.passwordForm.newPassword) {
      this.passwordError = "All password fields are required.";
      return;
    }
    if (this.passwordForm.newPassword !== this.passwordForm.confirmPassword) {
      this.passwordError = "New passwords do not match.";
      return;
    }
    if (this.passwordForm.newPassword.length < 6) {
      this.passwordError = "New password must be at least 6 characters.";
      return;
    }

    const user = this.currentUser();
    if (!user) return;

    this.isLoadingPassword = true;
    this.authService.changePassword(user.id, this.passwordForm.oldPassword, this.passwordForm.newPassword).subscribe({
      next: () => {
        this.isLoadingPassword = false;
        this.passwordSuccess = "Password changed successfully!";
        this.passwordForm = { oldPassword: "", newPassword: "", confirmPassword: "" };
      },
      error: (err: Error) => {
        this.isLoadingPassword = false;
        this.passwordError = err.message;
      },
    });
  }

  onLogout(): void {
    this.authService.logout("/login");
  }

  updateField(field: "name" | "email" | "username", value: string): void {
    this.profileForm.update((f) => ({ ...f, [field]: value }));
  }
}
