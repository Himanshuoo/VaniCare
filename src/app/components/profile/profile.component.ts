import { Component, OnInit, Output, EventEmitter, Input } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

export interface DoctorProfile {
  doctorName: string;
  clinicName: string;
  phoneNumber: string;
  specialization: string;
  registrationNo: string;
}

@Component({
  selector: 'app-profile-setup',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatSnackBarModule,
  ],
  template: `
    <div class="setup-page">
      <!-- Decorative Background -->
      <div class="setup-bg">
        <div class="bg-circle c1"></div>
        <div class="bg-circle c2"></div>
        <div class="bg-circle c3"></div>
      </div>

      <div class="setup-container">
        <!-- Welcome Header -->
        <div class="welcome-section">
          <div class="logo-pill">
            <mat-icon>favorite</mat-icon>
            <span>VaniCare</span>
          </div>

          <h1 class="welcome-title">
            {{ isEditing ? 'Edit Your Profile' : 'Welcome, Doctor! 🩺' }}
          </h1>
          <p class="welcome-subtitle">
            {{
              isEditing
                ? 'Update your details below'
                : "Set up your profile once — it auto-saves for every visit."
            }}
          </p>
        </div>

        <!-- Setup Card -->
        <mat-card class="setup-card" appearance="outlined">
          <mat-card-content>
            <!-- Avatar Preview -->
            <div class="avatar-preview">
              <div class="avatar-emoji">🩺</div>
              <div class="avatar-text">
                <span class="preview-name">{{
                  profile.doctorName || 'Dr. Your Name'
                }}</span>
                <span class="preview-clinic">{{
                  profile.clinicName || 'Your Clinic / Hospital'
                }}</span>
                @if (profile.phoneNumber) {
                <span class="preview-phone">📞 {{ profile.phoneNumber }}</span>
                }
              </div>
            </div>

            <div class="setup-form">
              <!-- Doctor Name with auto Dr. -->
              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Doctor Name</mat-label>
                <span matPrefix class="dr-prefix">Dr.&nbsp;</span>
                <input
                  matInput
                  [(ngModel)]="rawDoctorName"
                  (ngModelChange)="onNameChange($event)"
                  placeholder="Priya Sharma"
                  id="setup-doctor-name"
                  required
                />
                <mat-hint>We'll add "Dr." automatically</mat-hint>
              </mat-form-field>

              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Clinic / Hospital Name</mat-label>
                <mat-icon matPrefix>local_hospital</mat-icon>
                <input
                  matInput
                  [(ngModel)]="profile.clinicName"
                  placeholder="City Health Clinic"
                  id="setup-clinic-name"
                  required
                />
              </mat-form-field>

              <div class="form-row">
                <mat-form-field appearance="outline" class="half-width">
                  <mat-label>Specialization</mat-label>
                  <mat-icon matPrefix>medical_information</mat-icon>
                  <input
                    matInput
                    [(ngModel)]="profile.specialization"
                    placeholder="General Physician"
                    id="setup-specialization"
                  />
                </mat-form-field>

                <mat-form-field appearance="outline" class="half-width">
                  <mat-label>Reg. No.</mat-label>
                  <mat-icon matPrefix>pin</mat-icon>
                  <input
                    matInput
                    [(ngModel)]="profile.registrationNo"
                    placeholder="MCI-12345"
                    id="setup-reg-no"
                  />
                </mat-form-field>
              </div>

              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Mobile Number *</mat-label>
                <mat-icon matPrefix>phone</mat-icon>
                <input
                  matInput
                  [(ngModel)]="profile.phoneNumber"
                  placeholder="9876543210"
                  type="tel"
                  id="setup-phone"
                  required
                  maxlength="10"
                />
                <mat-hint>Required — patients & pharmacy will contact you here</mat-hint>
                @if (showPhoneError) {
                <mat-error>Mobile number is required</mat-error>
                }
              </mat-form-field>

              <button
                mat-flat-button
                class="save-btn"
                (click)="saveAndContinue()"
                [disabled]="!canSave()"
                id="setup-save-btn"
              >
                <mat-icon>{{
                  isEditing ? 'check_circle' : 'arrow_forward'
                }}</mat-icon>
                {{ isEditing ? 'Save Changes' : 'Get Started' }}
              </button>

              @if (!canSave()) {
              <p class="validation-hint">
                <mat-icon>info</mat-icon>
                Please fill Doctor Name, Clinic Name, and Mobile Number
              </p>
              }

              @if (isEditing) {
              <button
                mat-stroked-button
                class="cancel-btn"
                (click)="cancel()"
              >
                Cancel
              </button>
              }
            </div>
          </mat-card-content>
        </mat-card>
      </div>
    </div>
  `,
  styles: [
    `
      .setup-page {
        min-height: 100vh;
        display: flex;
        align-items: center;
        justify-content: center;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        position: relative;
        overflow: hidden;
        padding: 20px;
        box-sizing: border-box;
      }

      .setup-bg {
        position: absolute;
        inset: 0;
        pointer-events: none;
      }

      .bg-circle {
        position: absolute;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.06);
      }

      .c1 {
        width: 400px;
        height: 400px;
        top: -100px;
        right: -100px;
        animation: float 8s ease-in-out infinite;
      }

      .c2 {
        width: 300px;
        height: 300px;
        bottom: -80px;
        left: -80px;
        animation: float 10s ease-in-out infinite reverse;
      }

      .c3 {
        width: 200px;
        height: 200px;
        top: 40%;
        left: 60%;
        animation: float 6s ease-in-out infinite 2s;
      }

      @keyframes float {
        0%, 100% { transform: translate(0, 0); }
        50% { transform: translate(20px, -20px); }
      }

      .setup-container {
        position: relative;
        z-index: 1;
        width: 100%;
        max-width: 520px;
      }

      .welcome-section {
        text-align: center;
        margin-bottom: 28px;
      }

      .logo-pill {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 8px 20px;
        background: rgba(255, 255, 255, 0.15);
        backdrop-filter: blur(10px);
        border-radius: 40px;
        color: #fff;
        font-size: 15px;
        font-weight: 600;
        margin-bottom: 20px;
      }

      .logo-pill mat-icon {
        font-size: 20px;
        width: 20px;
        height: 20px;
      }

      .welcome-title {
        margin: 0;
        font-size: 30px;
        font-weight: 800;
        color: #fff;
        letter-spacing: -0.5px;
        line-height: 1.2;
      }

      .welcome-subtitle {
        margin: 10px 0 0;
        font-size: 15px;
        color: rgba(255, 255, 255, 0.8);
        line-height: 1.5;
      }

      /* Card */
      .setup-card {
        border-radius: 24px !important;
        box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15) !important;
        border: none !important;
        overflow: hidden;
      }

      .avatar-preview {
        display: flex;
        align-items: center;
        gap: 16px;
        padding: 20px 24px;
        margin: -16px -16px 20px;
        background: linear-gradient(135deg, #f8f9ff, #f0f1ff);
        border-radius: 16px;
      }

      .avatar-emoji {
        font-size: 42px;
        line-height: 1;
        flex-shrink: 0;
      }

      .avatar-text {
        display: flex;
        flex-direction: column;
        min-width: 0;
        gap: 2px;
      }

      .preview-name {
        font-size: 18px;
        font-weight: 700;
        color: #1e293b;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .preview-clinic {
        font-size: 13px;
        color: #64748b;
      }

      .preview-phone {
        font-size: 12px;
        color: #94a3b8;
      }

      /* Form */
      .setup-form {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }

      .form-row {
        display: flex;
        gap: 12px;
      }

      .full-width {
        width: 100%;
      }

      .half-width {
        flex: 1;
      }

      .dr-prefix {
        font-weight: 600;
        color: #667eea;
        font-size: 15px;
      }

      .save-btn {
        margin-top: 12px;
        height: 52px !important;
        font-size: 16px !important;
        font-weight: 600 !important;
        border-radius: 26px !important;
        background: linear-gradient(135deg, #667eea, #764ba2) !important;
        color: #fff !important;
        box-shadow: 0 4px 16px rgba(102, 126, 234, 0.4) !important;
        transition: all 0.2s ease !important;
        width: 100%;
      }

      .save-btn:hover:not(:disabled) {
        box-shadow: 0 6px 24px rgba(102, 126, 234, 0.55) !important;
        transform: translateY(-1px);
      }

      .save-btn:disabled {
        opacity: 0.5 !important;
      }

      .validation-hint {
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: 12px;
        color: #ef4444;
        margin: 4px 0 0;
        text-align: center;
        justify-content: center;
      }

      .validation-hint mat-icon {
        font-size: 16px;
        width: 16px;
        height: 16px;
      }

      .cancel-btn {
        width: 100%;
        height: 44px !important;
        border-radius: 22px !important;
        margin-top: 4px;
      }

      @media (max-width: 599px) {
        .welcome-title {
          font-size: 24px;
        }

        .form-row {
          flex-direction: column;
          gap: 4px;
        }

        .half-width {
          width: 100%;
        }
      }
    `,
  ],
})
export class ProfileSetupComponent implements OnInit {
  @Input() isEditing = false;
  @Output() profileSaved = new EventEmitter<DoctorProfile>();
  @Output() editCancelled = new EventEmitter<void>();

  profile: DoctorProfile = {
    doctorName: '',
    clinicName: '',
    phoneNumber: '',
    specialization: '',
    registrationNo: '',
  };

  rawDoctorName = '';
  showPhoneError = false;

  constructor(private snackBar: MatSnackBar) {}

  ngOnInit(): void {
    const saved = localStorage.getItem('doctorProfile');
    if (saved) {
      this.profile = { ...this.profile, ...JSON.parse(saved) };
      // Strip "Dr. " prefix for the raw input field
      this.rawDoctorName = this.profile.doctorName.replace(/^Dr\.\s*/i, '');
    }
  }

  onNameChange(value: string): void {
    // Auto-prefix "Dr." to the display name
    const cleaned = value.replace(/^Dr\.\s*/i, '').trim();
    this.rawDoctorName = cleaned;
    this.profile.doctorName = cleaned ? `Dr. ${cleaned}` : '';
  }

  canSave(): boolean {
    return !!(
      this.rawDoctorName.trim() &&
      this.profile.clinicName.trim() &&
      this.profile.phoneNumber.trim() &&
      this.profile.phoneNumber.replace(/\D/g, '').length >= 10
    );
  }

  saveAndContinue(): void {
    if (!this.canSave()) {
      this.showPhoneError = true;
      this.snackBar.open('⚠️ Please fill all required fields', 'OK', {
        duration: 3000,
      });
      return;
    }

    // Ensure Dr. prefix
    if (!this.profile.doctorName.startsWith('Dr.')) {
      this.profile.doctorName = `Dr. ${this.rawDoctorName.trim()}`;
    }

    localStorage.setItem('doctorProfile', JSON.stringify(this.profile));
    this.profileSaved.emit(this.profile);
    this.snackBar.open('✅ Profile saved!', 'OK', { duration: 2000 });
  }

  cancel(): void {
    this.editCancelled.emit();
  }
}
