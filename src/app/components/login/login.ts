import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { auth } from '../../firebase.config';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="login-container">
      <div class="login-card">
        <h2>{{ isLogin ? 'Login' : 'Create Account' }}</h2>
        
        <div *ngIf="errorMessage" class="error-message">
          {{ errorMessage }}
        </div>
        
        <div *ngIf="successMessage" class="success-message">
          {{ successMessage }}
        </div>

        <div class="form-group">
          <input 
            [(ngModel)]="email" 
            type="email" 
            placeholder="Email Address" 
            class="input"
            autocomplete="email">
        </div>
        
        <div class="form-group">
          <input 
            [(ngModel)]="password" 
            type="password" 
            placeholder="Password (min 6 characters)" 
            class="input"
            autocomplete="current-password">
        </div>
        
        <div class="form-group" *ngIf="!isLogin">
          <input 
            [(ngModel)]="displayName" 
            placeholder="Full Name" 
            class="input">
        </div>
        
        <button (click)="submit()" class="btn btn-primary" [disabled]="loading">
          {{ loading ? 'Please wait...' : (isLogin ? 'Login' : 'Register') }}
        </button>
        
        <p class="toggle" (click)="toggleMode()">
          {{ isLogin ? 'Need an account? Register' : 'Already have an account? Login' }}
        </p>
      </div>
    </div>
  `,
  styles: [`
    .login-container {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: calc(100vh - 100px);
      padding: 20px;
    }
    .login-card {
      background: white;
      padding: 40px;
      border-radius: 8px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.1);
      width: 100%;
      max-width: 400px;
    }
    h2 {
      margin: 0 0 20px 0;
      color: #333;
      text-align: center;
    }
    .form-group {
      margin-bottom: 15px;
    }
    .input {
      width: 100%;
      padding: 12px;
      border: 1px solid #ddd;
      border-radius: 4px;
      font-size: 14px;
      box-sizing: border-box;
    }
    .input:focus {
      outline: none;
      border-color: #2196F3;
    }
    .btn {
      width: 100%;
      padding: 12px;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      font-size: 16px;
    }
    .btn-primary {
      background: #2196F3;
      color: white;
    }
    .btn-primary:hover:not(:disabled) {
      background: #1976D2;
    }
    .btn-primary:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
    .toggle {
      text-align: center;
      margin-top: 20px;
      cursor: pointer;
      color: #2196F3;
    }
    .toggle:hover {
      text-decoration: underline;
    }
    .error-message {
      background: #ffebee;
      color: #c62828;
      padding: 10px;
      border-radius: 4px;
      margin-bottom: 15px;
      font-size: 14px;
      text-align: center;
    }
    .success-message {
      background: #e8f5e9;
      color: #2e7d32;
      padding: 10px;
      border-radius: 4px;
      margin-bottom: 15px;
      font-size: 14px;
      text-align: center;
    }
  `]
})
export class LoginComponent {
  isLogin = true;
  email = '';
  password = '';
  displayName = '';
  loading = false;
  errorMessage = '';
  successMessage = '';

  constructor(private router: Router) {}

  toggleMode() {
    this.isLogin = !this.isLogin;
    this.errorMessage = '';
    this.successMessage = '';
  }

  async submit() {
    this.errorMessage = '';
    this.successMessage = '';
    this.loading = true;

    try {
      if (this.isLogin) {
        // LOGIN
        const result = await signInWithEmailAndPassword(auth, this.email, this.password);
        console.log('Login successful:', result.user.email);
        this.successMessage = 'Login successful! Redirecting...';
        setTimeout(() => {
          this.router.navigate(['/dashboard']);
        }, 1000);
      } else {
        // REGISTER
        if (!this.displayName) {
          this.errorMessage = 'Please enter your name';
          this.loading = false;
          return;
        }
        
        if (this.password.length < 6) {
          this.errorMessage = 'Password must be at least 6 characters';
          this.loading = false;
          return;
        }
        
        const result = await createUserWithEmailAndPassword(auth, this.email, this.password);
        await updateProfile(result.user, { displayName: this.displayName });
        console.log('Registration successful:', result.user.email);
        this.successMessage = 'Account created successfully! Please login.';
        
        // Clear form and switch to login mode
        setTimeout(() => {
          this.isLogin = true;
          this.email = '';
          this.password = '';
          this.displayName = '';
          this.successMessage = '';
        }, 2000);
      }
    } catch (error: any) {
      console.error('Auth error:', error);
      
      // Handle specific Firebase errors
      switch (error.code) {
        case 'auth/email-already-in-use':
          this.errorMessage = 'Email already registered. Please login instead.';
          break;
        case 'auth/invalid-email':
          this.errorMessage = 'Invalid email address format.';
          break;
        case 'auth/weak-password':
          this.errorMessage = 'Password should be at least 6 characters.';
          break;
        case 'auth/user-not-found':
          this.errorMessage = 'No account found with this email. Please register.';
          break;
        case 'auth/wrong-password':
          this.errorMessage = 'Incorrect password. Please try again.';
          break;
        case 'auth/too-many-requests':
          this.errorMessage = 'Too many failed attempts. Please try again later.';
          break;
        default:
          this.errorMessage = error.message || 'Authentication failed. Please try again.';
      }
    } finally {
      this.loading = false;
    }
  }
}