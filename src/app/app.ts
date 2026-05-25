import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';
import {
  ProfileSetupComponent,
  DoctorProfile,
} from './components/profile/profile.component';
import { PrescriptionComponent } from './components/prescription/prescription.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    MatIconModule,
    MatButtonModule,
    MatTooltipModule,
    MatMenuModule,
    MatDividerModule,
    ProfileSetupComponent,
    PrescriptionComponent,
  ],
  template: `
    <!-- ═══ SETUP PAGE ═══ -->
    @if (!hasProfile || isEditingProfile) {
    <app-profile-setup
      [isEditing]="isEditingProfile"
      (profileSaved)="onProfileSaved($event)"
      (editCancelled)="onEditCancelled()"
    ></app-profile-setup>
    }

    <!-- ═══ MAIN APP ═══ -->
    @if (hasProfile && !isEditingProfile) {
    <div class="app-shell">
      <!-- Header -->
      <header class="app-header">
        <div class="header-inner">
          <!-- Left: Brand + Tagline -->
          <div class="header-left">
            <div class="header-logo">
              <mat-icon>favorite</mat-icon>
            </div>
            <div class="brand-text">
              <span class="header-brand">VaniCare</span>
              <span class="header-tagline">Voice Prescription Assistant</span>
            </div>
          </div>

          <!-- Right: Doctor Profile Chip -->
          <button
            class="doctor-chip"
            [matMenuTriggerFor]="profileMenu"
            id="doctor-chip"
          >
            <div class="chip-avatar">🩺</div>
            <div class="chip-info">
              <span class="chip-name">{{ profile.doctorName }}</span>
              <span class="chip-clinic">{{ profile.clinicName }}</span>
            </div>
            <mat-icon class="chip-arrow">expand_more</mat-icon>
          </button>

          <!-- Profile Dropdown Menu -->
          <mat-menu #profileMenu="matMenu" class="profile-menu">
            <div class="menu-profile-card">
              <div class="menu-avatar-lg">🩺</div>
              <div class="menu-profile-info">
                <strong>{{ profile.doctorName }}</strong>
                @if (profile.specialization) {
                <span class="menu-spec">{{ profile.specialization }}</span>
                }
                <span class="menu-clinic">
                  <mat-icon>local_hospital</mat-icon>
                  {{ profile.clinicName }}
                </span>
                <span class="menu-phone">
                  <mat-icon>phone</mat-icon>
                  {{ profile.phoneNumber }}
                </span>
                @if (profile.registrationNo) {
                <span class="menu-reg">
                  <mat-icon>badge</mat-icon>
                  Reg: {{ profile.registrationNo }}
                </span>
                }
              </div>
            </div>
            <mat-divider></mat-divider>
            <button mat-menu-item (click)="editProfile()">
              <mat-icon>edit</mat-icon>
              <span>Edit Profile</span>
            </button>
          </mat-menu>
        </div>
      </header>

      <!-- Main Content -->
      <main class="main-content">
        <app-prescription></app-prescription>
      </main>

      <!-- Footer -->
      <footer class="app-footer">
        <mat-icon class="footer-icon">favorite</mat-icon>
        <span>VaniCare · Speak it. Prescribe it. Send it.</span>
      </footer>
    </div>
    }
  `,
  styles: [
    `
      :host {
        display: block;
      }

      .app-shell {
        display: flex;
        flex-direction: column;
        min-height: 100vh;
        background: #f0f4f8;
      }

      /* ─── Header ─── */
      .app-header {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        position: sticky;
        top: 0;
        z-index: 100;
        box-shadow: 0 4px 20px rgba(102, 126, 234, 0.35);
      }

      .header-inner {
        max-width: 760px;
        width: 100%;
        margin: 0 auto;
        padding: 10px 16px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        box-sizing: border-box;
      }

      .header-left {
        display: flex;
        align-items: center;
        gap: 10px;
      }

      .header-logo {
        width: 38px;
        height: 38px;
        border-radius: 12px;
        background: rgba(255, 255, 255, 0.2);
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .header-logo mat-icon {
        font-size: 20px;
        width: 20px;
        height: 20px;
        color: #fff;
      }

      .brand-text {
        display: flex;
        flex-direction: column;
      }

      .header-brand {
        font-size: 20px;
        font-weight: 700;
        color: #fff;
        letter-spacing: -0.3px;
        line-height: 1.1;
      }

      .header-tagline {
        font-size: 11px;
        color: rgba(255, 255, 255, 0.75);
        font-weight: 400;
      }

      /* ─── Doctor Chip ─── */
      .doctor-chip {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 6px 14px 6px 8px;
        border: 1px solid rgba(255, 255, 255, 0.2);
        background: rgba(255, 255, 255, 0.12);
        backdrop-filter: blur(10px);
        border-radius: 40px;
        cursor: pointer;
        transition: all 0.2s ease;
        max-width: 300px;
      }

      .doctor-chip:hover {
        background: rgba(255, 255, 255, 0.22);
        border-color: rgba(255, 255, 255, 0.35);
      }

      .chip-avatar {
        font-size: 22px;
        line-height: 1;
        flex-shrink: 0;
      }

      .chip-info {
        display: flex;
        flex-direction: column;
        min-width: 0;
        text-align: left;
      }

      .chip-name {
        font-size: 13px;
        font-weight: 600;
        color: #fff;
        line-height: 1.2;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .chip-clinic {
        font-size: 11px;
        color: rgba(255, 255, 255, 0.7);
        line-height: 1.2;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .chip-arrow {
        font-size: 18px;
        width: 18px;
        height: 18px;
        color: rgba(255, 255, 255, 0.6);
        flex-shrink: 0;
      }

      /* ─── Main Content ─── */
      .main-content {
        flex: 1;
        max-width: 760px;
        width: 100%;
        margin: 0 auto;
        padding: 24px 16px;
        box-sizing: border-box;
      }

      /* ─── Footer ─── */
      .app-footer {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        padding: 20px;
        background: #fff;
        border-top: 1px solid #e2e8f0;
        font-size: 13px;
        color: #94a3b8;
      }

      .footer-icon {
        font-size: 16px;
        width: 16px;
        height: 16px;
        color: #e879a8;
      }

      /* ─── Mobile ─── */
      @media (max-width: 599px) {
        .header-tagline {
          display: none;
        }

        .doctor-chip {
          max-width: 200px;
        }

        .main-content {
          padding: 16px 10px;
        }
      }
    `,
  ],
})
export class AppComponent implements OnInit {
  hasProfile = false;
  isEditingProfile = false;
  profile: DoctorProfile = {
    doctorName: '',
    clinicName: '',
    phoneNumber: '',
    specialization: '',
    registrationNo: '',
  };

  ngOnInit(): void {
    this.loadProfile();
  }

  private loadProfile(): void {
    const saved = localStorage.getItem('doctorProfile');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.doctorName?.trim() && parsed.phoneNumber?.trim()) {
        this.profile = parsed;
        this.hasProfile = true;
      }
    }
  }

  onProfileSaved(profile: DoctorProfile): void {
    this.profile = profile;
    this.hasProfile = true;
    this.isEditingProfile = false;
  }

  editProfile(): void {
    this.isEditingProfile = true;
  }

  onEditCancelled(): void {
    this.isEditingProfile = false;
  }
}
