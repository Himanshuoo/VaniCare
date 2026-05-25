import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatTabsModule } from '@angular/material/tabs';

@Component({
  selector: 'app-preview-dialog',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatTabsModule,
  ],
  template: `
    <h2 mat-dialog-title class="dialog-title">
      <mat-icon class="title-icon">{{ data.isPharmacy ? 'local_pharmacy' : 'preview' }}</mat-icon>
      {{ data.isPharmacy ? 'Send to Pharmacy / Clinic' : 'WhatsApp Preview' }}
    </h2>

    <mat-dialog-content>
      <!-- Pharmacy: enter number -->
      @if (data.isPharmacy) {
      <div class="pharmacy-input">
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Pharmacy / Clinic WhatsApp Number</mat-label>
          <mat-icon matPrefix>phone</mat-icon>
          <input
            matInput
            [(ngModel)]="pharmacyNumber"
            placeholder="9876543210"
            type="tel"
            maxlength="10"
          />
          <mat-hint>Enter the mobile number or group admin's number</mat-hint>
        </mat-form-field>
      </div>
      }

      <!-- Patient info row -->
      @if (!data.isPharmacy) {
      <div class="preview-info">
        <div class="info-row">
          <mat-icon>person</mat-icon>
          <span>{{ data.patientName || 'Patient' }}</span>
        </div>
        <div class="info-row">
          <mat-icon>phone</mat-icon>
          <span>{{ data.patientMobile }}</span>
        </div>
      </div>
      }

      <!-- Message Preview -->
      <div class="preview-box">
        <div class="message-bubble">
          <pre class="message-text">{{ data.message }}</pre>
        </div>
      </div>
    </mat-dialog-content>

    <mat-dialog-actions align="end">
      <button mat-stroked-button (click)="onCancel()" class="cancel-btn">
        <mat-icon>close</mat-icon>
        Cancel
      </button>
      <button
        mat-flat-button
        class="send-btn"
        (click)="onSend()"
        [disabled]="data.isPharmacy && !pharmacyNumber.trim()"
      >
        <mat-icon>send</mat-icon>
        {{ data.isPharmacy ? 'Send to Pharmacy' : 'Send via WhatsApp' }}
      </button>
    </mat-dialog-actions>
  `,
  styles: [
    `
      .dialog-title {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 20px;
      }

      .title-icon {
        color: var(--mat-sys-primary);
      }

      .full-width {
        width: 100%;
      }

      .pharmacy-input {
        margin-bottom: 16px;
      }

      .preview-info {
        display: flex;
        gap: 20px;
        margin-bottom: 16px;
        flex-wrap: wrap;
      }

      .info-row {
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: 14px;
        color: var(--mat-sys-on-surface-variant);
      }

      .info-row mat-icon {
        font-size: 18px;
        width: 18px;
        height: 18px;
      }

      .preview-box {
        background: #e5ddd5;
        border-radius: 12px;
        padding: 16px;
        max-height: 350px;
        overflow-y: auto;
      }

      .message-bubble {
        background: #dcf8c6;
        border-radius: 8px;
        padding: 12px 16px;
        max-width: 95%;
        box-shadow: 0 1px 1px rgba(0, 0, 0, 0.1);
      }

      .message-text {
        white-space: pre-wrap;
        word-wrap: break-word;
        font-family: 'Roboto', sans-serif;
        font-size: 13px;
        line-height: 1.5;
        color: #111;
        margin: 0;
      }

      .cancel-btn {
        border-radius: 20px !important;
      }

      .send-btn {
        background-color: #25d366 !important;
        color: white !important;
        border-radius: 20px !important;
      }

      .send-btn:disabled {
        background-color: #a5d6a7 !important;
        color: rgba(255,255,255,0.7) !important;
      }

      mat-dialog-actions {
        padding: 16px 24px !important;
      }
    `,
  ],
})
export class PreviewDialogComponent {
  pharmacyNumber = '';

  constructor(
    public dialogRef: MatDialogRef<PreviewDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {
    // Pre-fill pharmacy number from profile if available
    if (data.isPharmacy && data.pharmacyNumber) {
      this.pharmacyNumber = data.pharmacyNumber;
    }
  }

  onCancel(): void {
    this.dialogRef.close(false);
  }

  onSend(): void {
    if (this.data.isPharmacy) {
      this.dialogRef.close({ confirmed: true, pharmacyNumber: this.pharmacyNumber });
    } else {
      this.dialogRef.close({ confirmed: true });
    }
  }
}
