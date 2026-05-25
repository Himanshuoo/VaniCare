import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Subscription } from 'rxjs';
import { VoiceRecorderService } from '../../services/voice-recorder.service';
import { DoctorProfile } from '../profile/profile.component';
import { PreviewDialogComponent } from '../preview-dialog/preview-dialog.component';
import { jsPDF } from 'jspdf';

interface PrescriptionTemplate {
  name: string;
  icon: string;
  color: string;
  content: string;
}

/** Hindi translations for common prescription terms */
const HINDI_MAP: Record<string, string> = {
  'Symptoms:': 'लक्षण (Symptoms):',
  'Diagnosis:': 'निदान (Diagnosis):',
  'Medicines:': 'दवाइयाँ (Medicines):',
  'Advice:': 'सलाह (Advice):',
  'Investigations:': 'जांच (Investigations):',
  'Vitals:': 'शारीरिक जांच (Vitals):',
  // Common advice in Hindi
  'Plenty of fluids': 'Plenty of fluids / खूब पानी पिएं',
  'Rest for 2-3 days': 'Rest for 2-3 days / 2-3 दिन आराम करें',
  'Steam inhalation twice daily': 'Steam inhalation twice daily / दिन में दो बार भाप लें',
  'Follow diabetic diet': 'Follow diabetic diet / मधुमेह आहार का पालन करें',
  'Regular exercise (30 min walk daily)': 'Regular exercise / रोज़ 30 मिनट पैदल चलें',
  'Monitor blood sugar regularly': 'Monitor blood sugar / नियमित शुगर जांच कराएं',
  'Avoid sweets and refined carbs': 'Avoid sweets / मिठाई और मैदा से बचें',
  'Low salt diet (< 5g/day)': 'Low salt diet / कम नमक खाएं (< 5g/day)',
  'Monitor BP daily': 'Monitor BP daily / रोज़ BP जांच करें',
  'Avoid spicy, oily food': 'Avoid spicy, oily food / तीखा-तला खाना न खाएं',
  'Small frequent meals': 'Small frequent meals / थोड़ा-थोड़ा बार-बार खाएं',
  'Keep area clean and dry': 'Keep area clean and dry / जगह को साफ और सूखा रखें',
  'Avoid scratching': 'Avoid scratching / खुजली न करें',
  'Wear loose cotton clothes': 'Wear loose cotton clothes / ढीले सूती कपड़े पहनें',
  'Light diet': 'Light diet / हल्का खाना खाएं',
  'Adequate fluids (ORS if needed)': 'Adequate fluids / पर्याप्त पानी (ORS) पिलाएं',
  'Hot fomentation': 'Hot fomentation / गर्म सिकाई करें',
  'Avoid heavy lifting': 'Avoid heavy lifting / भारी सामान न उठाएं',
};

@Component({
  selector: 'app-prescription',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatDividerModule,
    MatSnackBarModule,
    MatDialogModule,
    MatTooltipModule,
  ],
  template: `
    <!-- Patient Details -->
    <mat-card class="section-card" appearance="outlined">
      <div class="card-header-bar patient-bar">
        <div class="card-header-icon">
          <mat-icon>person_add</mat-icon>
        </div>
        <div class="card-header-text">
          <h3>Patient Details</h3>
          <p>Tap 🎤 to fill with voice</p>
        </div>
      </div>

      <mat-card-content>
        <div class="patient-form">
          <div class="voice-field">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Patient Name</mat-label>
              <mat-icon matPrefix>person</mat-icon>
              <input
                matInput
                [(ngModel)]="patientName"
                placeholder="Patient full name"
                id="patient-name-input"
              />
            </mat-form-field>
            <button
              mat-icon-button
              class="field-mic-btn"
              [class.active]="activeField === 'patientName'"
              (click)="voiceFillField('patientName')"
              matTooltip="Speak patient name"
              [disabled]="!isSupported"
            >
              <mat-icon>{{ activeField === 'patientName' ? 'stop' : 'mic' }}</mat-icon>
            </button>
          </div>

          <div class="form-row">
            <div class="voice-field half-width">
              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Age</mat-label>
                <mat-icon matPrefix>cake</mat-icon>
                <input matInput [(ngModel)]="patientAge" placeholder="Age" id="patient-age-input" />
              </mat-form-field>
              <button
                mat-icon-button
                class="field-mic-btn"
                [class.active]="activeField === 'patientAge'"
                (click)="voiceFillField('patientAge')"
                matTooltip="Speak age"
                [disabled]="!isSupported"
              >
                <mat-icon>{{ activeField === 'patientAge' ? 'stop' : 'mic' }}</mat-icon>
              </button>
            </div>

            <div class="voice-field half-width">
              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Mobile Number</mat-label>
                <mat-icon matPrefix>phone_android</mat-icon>
                <input
                  matInput
                  [(ngModel)]="patientMobile"
                  placeholder="9876543210"
                  type="tel"
                  id="patient-mobile-input"
                />
              </mat-form-field>
              <button
                mat-icon-button
                class="field-mic-btn"
                [class.active]="activeField === 'patientMobile'"
                (click)="voiceFillField('patientMobile')"
                matTooltip="Speak mobile"
                [disabled]="!isSupported"
              >
                <mat-icon>{{ activeField === 'patientMobile' ? 'stop' : 'mic' }}</mat-icon>
              </button>
            </div>
          </div>
        </div>
      </mat-card-content>
    </mat-card>

    <!-- Voice Dictation -->
    <mat-card class="section-card" appearance="outlined">
      <div class="card-header-bar voice-bar">
        <div class="card-header-icon voice-header-icon">
          <mat-icon>mic</mat-icon>
        </div>
        <div class="card-header-text">
          <h3>Voice Dictation</h3>
          <p>Dictate prescription using your voice</p>
        </div>
      </div>

      <mat-card-content>
        <div class="voice-section">
          @if (!isSupported) {
          <div class="error-banner">
            <mat-icon>warning</mat-icon>
            <span>Speech recognition not supported. Please use Chrome or Edge.</span>
          </div>
          }
          @if (voiceError) {
          <div class="error-banner">
            <mat-icon>error_outline</mat-icon>
            <span>{{ voiceError }}</span>
          </div>
          }

          <div class="voice-controls">
            <button
              mat-fab extended
              [class.recording]="isListening && !activeField"
              (click)="toggleRecording()"
              [disabled]="!isSupported"
              class="record-btn"
              id="record-btn"
            >
              <mat-icon>{{ isListening && !activeField ? 'stop' : 'mic' }}</mat-icon>
              {{ isListening && !activeField ? 'Stop Recording' : 'Start Recording' }}
            </button>

            @if (isListening && !activeField) {
            <div class="listening-indicator">
              <div class="wave-bar"></div>
              <div class="wave-bar"></div>
              <div class="wave-bar"></div>
              <div class="wave-bar"></div>
              <div class="wave-bar"></div>
            </div>
            <span class="listening-text">Listening...</span>
            }
          </div>

          @if ((isListening && !activeField) || lastTranscript) {
          <div class="transcript-area">
            <label class="transcript-label">
              <mat-icon>text_fields</mat-icon> Voice Output
            </label>
            <div class="transcript-text">{{ lastTranscript || 'Speak now...' }}</div>
            @if (lastTranscript) {
            <button mat-flat-button class="insert-btn" (click)="insertTranscript()" id="insert-transcript-btn">
              <mat-icon>add_circle</mat-icon> Insert into Prescription
            </button>
            }
          </div>
          }
        </div>
      </mat-card-content>
    </mat-card>

    <!-- Quick Templates -->
    <mat-card class="section-card" appearance="outlined">
      <div class="card-header-bar template-bar">
        <div class="card-header-icon template-header-icon">
          <mat-icon>auto_awesome</mat-icon>
        </div>
        <div class="card-header-text">
          <h3>Quick Templates</h3>
          <p>Select a template to get started</p>
        </div>
      </div>

      <mat-card-content>
        <div class="templates-grid">
          @for (template of templates; track template.name) {
          <button
            class="template-tile"
            [style.--tile-color]="template.color"
            (click)="applyTemplate(template)"
            [class.active]="activeTemplate === template.name"
          >
            <mat-icon class="template-tile-icon">{{ template.icon }}</mat-icon>
            <span class="template-tile-name">{{ template.name }}</span>
          </button>
          }
        </div>
      </mat-card-content>
    </mat-card>

    <!-- Prescription Editor -->
    <mat-card class="section-card" appearance="outlined">
      <div class="card-header-bar rx-bar">
        <div class="card-header-icon rx-header-icon">
          <mat-icon>description</mat-icon>
        </div>
        <div class="card-header-text">
          <h3>Prescription</h3>
          <p>Edit and finalize</p>
        </div>
        <button mat-icon-button (click)="resetPrescription()" matTooltip="Reset" class="reset-icon-btn">
          <mat-icon>refresh</mat-icon>
        </button>
      </div>

      <mat-card-content>
        <mat-form-field appearance="outline" class="full-width prescription-field">
          <mat-label>Prescription Content</mat-label>
          <textarea
            matInput
            [(ngModel)]="prescriptionText"
            rows="14"
            class="prescription-textarea"
            id="prescription-textarea"
          ></textarea>
        </mat-form-field>
      </mat-card-content>
    </mat-card>

    <!-- Action Buttons -->
    <div class="action-buttons">
      <button
        mat-fab extended
        (click)="previewAndSendWhatsApp()"
        class="action-btn whatsapp-btn"
        id="send-whatsapp-btn"
        [disabled]="!patientMobile"
        matTooltip="Send bilingual prescription to patient"
      >
        <mat-icon>send</mat-icon>
        Send to Patient
      </button>

      <button
        mat-fab extended
        (click)="sendToPharmacy()"
        class="action-btn pharmacy-btn"
        id="send-pharmacy-btn"
        matTooltip="Send prescription to pharmacy / clinic"
      >
        <mat-icon>local_pharmacy</mat-icon>
        Send to Pharmacy
      </button>

      <button
        mat-fab extended
        class="action-btn pdf-btn"
        (click)="downloadPDF()"
        id="download-pdf-btn"
        matTooltip="Download as PDF"
      >
        <mat-icon>picture_as_pdf</mat-icon>
        Download PDF
      </button>
    </div>
  `,
  styles: [
    `
      .section-card {
        margin-bottom: 20px;
        border-radius: 20px !important;
        overflow: hidden;
        border: none !important;
        box-shadow: 0 1px 3px rgba(0,0,0,0.04), 0 4px 16px rgba(0,0,0,0.04) !important;
        transition: box-shadow 0.2s ease;
      }

      .section-card:hover {
        box-shadow: 0 4px 20px rgba(0,0,0,0.08), 0 8px 32px rgba(0,0,0,0.04) !important;
      }

      .card-header-bar {
        display: flex;
        align-items: center;
        gap: 14px;
        padding: 20px 24px 8px;
      }

      .card-header-icon {
        width: 44px;
        height: 44px;
        border-radius: 14px;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }

      .card-header-icon mat-icon { color: #fff; font-size: 22px; }

      .patient-bar .card-header-icon { background: linear-gradient(135deg, #3b82f6, #2563eb); }
      .voice-bar .voice-header-icon { background: linear-gradient(135deg, #ef4444, #dc2626); }
      .template-bar .template-header-icon { background: linear-gradient(135deg, #f59e0b, #d97706); }
      .rx-bar .rx-header-icon { background: linear-gradient(135deg, #10b981, #059669); }

      .card-header-text { flex: 1; }
      .card-header-text h3 { margin: 0; font-size: 17px; font-weight: 600; color: #1e293b; }
      .card-header-text p { margin: 2px 0 0; font-size: 13px; color: #94a3b8; }
      .reset-icon-btn { color: #94a3b8 !important; }

      /* Voice-fillable fields */
      .voice-field { display: flex; align-items: flex-start; gap: 4px; }
      .voice-field mat-form-field { flex: 1; }

      .field-mic-btn {
        margin-top: 8px;
        color: #94a3b8 !important;
        transition: all 0.2s ease !important;
      }
      .field-mic-btn:hover { color: #667eea !important; background: rgba(102,126,234,0.08) !important; }
      .field-mic-btn.active {
        color: #fff !important;
        background: #ef4444 !important;
        animation: micPulse 1s ease-in-out infinite alternate;
      }

      @keyframes micPulse {
        from { box-shadow: 0 0 0 0 rgba(239,68,68,0.4); }
        to { box-shadow: 0 0 0 8px rgba(239,68,68,0); }
      }

      .patient-form { display: flex; flex-direction: column; gap: 4px; padding-top: 12px; }
      .form-row { display: flex; gap: 8px; }
      .full-width { width: 100%; }
      .half-width { flex: 1; }

      /* Voice */
      .voice-section { padding-top: 12px; }
      .voice-controls { display: flex; align-items: center; gap: 20px; flex-wrap: wrap; }

      .record-btn {
        height: 56px !important; font-size: 16px !important;
        border-radius: 28px !important; padding: 0 32px !important;
        background: linear-gradient(135deg, #667eea, #764ba2) !important;
        color: #fff !important;
        box-shadow: 0 4px 14px rgba(102,126,234,0.4) !important;
      }
      .record-btn:hover { box-shadow: 0 6px 20px rgba(102,126,234,0.55) !important; }
      .record-btn.recording {
        background: linear-gradient(135deg, #ef4444, #dc2626) !important;
        box-shadow: 0 4px 14px rgba(239,68,68,0.4) !important;
        animation: recordPulse 2s ease-in-out infinite;
      }

      @keyframes recordPulse {
        0%,100% { box-shadow: 0 4px 14px rgba(239,68,68,0.4); }
        50% { box-shadow: 0 4px 28px rgba(239,68,68,0.6); }
      }

      .listening-indicator { display: flex; align-items: center; gap: 3px; height: 32px; }
      .wave-bar {
        width: 4px; height: 8px; background: #ef4444;
        border-radius: 2px; animation: wave 1s ease-in-out infinite;
      }
      .wave-bar:nth-child(1) { animation-delay: 0s; }
      .wave-bar:nth-child(2) { animation-delay: 0.15s; }
      .wave-bar:nth-child(3) { animation-delay: 0.3s; }
      .wave-bar:nth-child(4) { animation-delay: 0.45s; }
      .wave-bar:nth-child(5) { animation-delay: 0.6s; }

      @keyframes wave { 0%,100% { height: 8px; } 50% { height: 28px; } }

      .listening-text {
        color: #ef4444; font-weight: 600; font-size: 15px;
        animation: fadeInOut 1.5s ease-in-out infinite;
      }
      @keyframes fadeInOut { 0%,100% { opacity: 0.5; } 50% { opacity: 1; } }

      .error-banner {
        display: flex; align-items: center; gap: 10px;
        padding: 14px 18px; background: linear-gradient(135deg, #fff7ed, #ffedd5);
        border: 1px solid #fed7aa; border-radius: 12px; margin-bottom: 16px;
        color: #c2410c; font-size: 14px;
      }
      .error-banner mat-icon { flex-shrink: 0; color: #ea580c; }

      .transcript-area {
        margin-top: 20px; padding: 16px 20px;
        background: linear-gradient(135deg, #f8fafc, #f1f5f9);
        border-radius: 16px; border: 1px solid #e2e8f0;
      }
      .transcript-label {
        display: flex; align-items: center; gap: 6px;
        font-size: 11px; font-weight: 700; text-transform: uppercase;
        letter-spacing: 0.8px; color: #64748b; margin-bottom: 10px;
      }
      .transcript-label mat-icon { font-size: 16px; width: 16px; height: 16px; }
      .transcript-text { font-size: 15px; line-height: 1.7; color: #1e293b; min-height: 40px; }
      .insert-btn {
        margin-top: 14px; border-radius: 20px !important; height: 40px;
        background: linear-gradient(135deg, #667eea, #764ba2) !important; color: #fff !important;
      }

      /* Templates */
      .templates-grid {
        display: grid; grid-template-columns: repeat(auto-fill, minmax(130px, 1fr));
        gap: 10px; padding: 12px 0 8px;
      }
      .template-tile {
        display: flex; flex-direction: column; align-items: center; gap: 8px;
        padding: 16px 10px; border: 2px solid #e2e8f0; border-radius: 16px;
        background: #fff; cursor: pointer; transition: all 0.2s ease;
      }
      .template-tile:hover {
        border-color: var(--tile-color, #667eea);
        background: color-mix(in srgb, var(--tile-color, #667eea) 6%, white);
        transform: translateY(-2px); box-shadow: 0 4px 12px rgba(0,0,0,0.08);
      }
      .template-tile.active {
        border-color: var(--tile-color, #667eea);
        background: color-mix(in srgb, var(--tile-color, #667eea) 10%, white);
        box-shadow: 0 0 0 3px color-mix(in srgb, var(--tile-color, #667eea) 20%, transparent);
      }
      .template-tile-icon { font-size: 28px; width: 28px; height: 28px; color: var(--tile-color, #667eea); }
      .template-tile-name { font-size: 12px; font-weight: 600; color: #475569; text-align: center; line-height: 1.2; }

      /* Prescription */
      .prescription-field { padding-top: 12px; }
      .prescription-textarea { font-family: 'Roboto', monospace; font-size: 15px; line-height: 1.8; }

      /* Action Buttons */
      .action-buttons {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 12px;
        margin: 28px 0 40px;
      }

      .action-btn {
        height: 56px !important; font-size: 15px !important;
        font-weight: 600 !important; border-radius: 28px !important;
        transition: all 0.2s ease !important;
      }

      .whatsapp-btn {
        background: linear-gradient(135deg, #25d366, #128c7e) !important;
        color: white !important;
        box-shadow: 0 4px 14px rgba(37,211,102,0.35) !important;
      }
      .whatsapp-btn:hover { box-shadow: 0 6px 20px rgba(37,211,102,0.5) !important; }
      .whatsapp-btn:disabled { background: #cbd5e1 !important; color: #94a3b8 !important; box-shadow: none !important; }

      .pharmacy-btn {
        background: linear-gradient(135deg, #8b5cf6, #7c3aed) !important;
        color: white !important;
        box-shadow: 0 4px 14px rgba(139,92,246,0.35) !important;
      }
      .pharmacy-btn:hover { box-shadow: 0 6px 20px rgba(139,92,246,0.5) !important; }

      .pdf-btn {
        background: linear-gradient(135deg, #ef4444, #dc2626) !important;
        color: white !important;
        box-shadow: 0 4px 14px rgba(239,68,68,0.35) !important;
        grid-column: 1 / -1;
      }
      .pdf-btn:hover { box-shadow: 0 6px 20px rgba(239,68,68,0.5) !important; }

      @media (max-width: 599px) {
        .form-row { flex-direction: column; gap: 4px; }
        .half-width { width: 100%; }
        .action-buttons { grid-template-columns: 1fr; }
        .pdf-btn { grid-column: auto; }
        .templates-grid { grid-template-columns: repeat(3, 1fr); gap: 8px; }
        .template-tile { padding: 12px 6px; }
        .card-header-bar { padding: 16px 16px 6px; }
      }
    `,
  ],
})
export class PrescriptionComponent implements OnInit, OnDestroy {
  patientName = '';
  patientAge = '';
  patientMobile = '';
  prescriptionText = '';
  isListening = false;
  isSupported = false;
  voiceError = '';
  lastTranscript = '';
  activeTemplate = 'General';
  activeField: string | null = null;

  private subscriptions: Subscription[] = [];

  templates: PrescriptionTemplate[] = [
    {
      name: 'General', icon: 'medical_services', color: '#3b82f6',
      content: `Symptoms:\n\n\nDiagnosis:\n\n\nMedicines:\n\n\nAdvice:\n`,
    },
    {
      name: 'Fever / Flu', icon: 'thermostat', color: '#ef4444',
      content: `Symptoms:\n- Fever\n- Body ache\n- Cold / Cough\n\nDiagnosis:\nViral Fever / Upper Respiratory Tract Infection\n\nMedicines:\n1. Tab. Paracetamol 500mg — 1 tab SOS (if fever > 100°F)\n2. Tab. Cetirizine 10mg — 1 tab at night\n3. Syp. Cough Suppressant — 2 tsp TDS\n\nAdvice:\n- Plenty of fluids\n- Rest for 2-3 days\n- Steam inhalation twice daily\n- Follow up if fever persists > 3 days\n`,
    },
    {
      name: 'Diabetes', icon: 'bloodtype', color: '#8b5cf6',
      content: `Symptoms:\n\n\nDiagnosis:\nType 2 Diabetes Mellitus\n\nInvestigations:\n- FBS / PPBS\n- HbA1c\n- Lipid Profile\n- Kidney Function Test\n\nMedicines:\n1. Tab. Metformin 500mg — 1 tab BD (after meals)\n2. \n\nAdvice:\n- Follow diabetic diet\n- Regular exercise (30 min walk daily)\n- Monitor blood sugar regularly\n- Avoid sweets and refined carbs\n- Follow up after 1 month with reports\n`,
    },
    {
      name: 'Hypertension', icon: 'monitor_heart', color: '#ec4899',
      content: `Symptoms:\n- Headache\n- Dizziness\n\nDiagnosis:\nEssential Hypertension\n\nVitals:\nBP: ___ / ___ mmHg\n\nMedicines:\n1. Tab. Amlodipine 5mg — 1 tab OD (morning)\n2. \n\nAdvice:\n- Low salt diet (< 5g/day)\n- Regular exercise\n- Avoid stress\n- Monitor BP daily\n- Follow up after 2 weeks\n`,
    },
    {
      name: 'Gastric', icon: 'restaurant', color: '#f59e0b',
      content: `Symptoms:\n- Acidity / Bloating\n- Abdominal pain\n\nDiagnosis:\nAcid Peptic Disease / GERD\n\nMedicines:\n1. Tab. Pantoprazole 40mg — 1 tab OD (before breakfast)\n2. Syp. Antacid — 2 tsp TDS (after meals)\n3. Tab. Domperidone 10mg — 1 tab BD (before meals)\n\nAdvice:\n- Avoid spicy, oily food\n- Small frequent meals\n- No lying down immediately after meals\n- Avoid tea/coffee on empty stomach\n- Follow up after 1 week\n`,
    },
    {
      name: 'Pediatric', icon: 'child_care', color: '#10b981',
      content: `Patient (Child):\nWeight: ___ kg\n\nSymptoms:\n\n\nDiagnosis:\n\n\nMedicines:\n1. Syp. __________ — ___ ml TDS x 5 days\n2. Drops __________ — ___ drops BD\n\nAdvice:\n- Adequate fluids (ORS if needed)\n- Light diet\n- Monitor temperature\n- Bring back if symptoms worsen\n- Follow up after 3 days\n`,
    },
    {
      name: 'Ortho', icon: 'accessibility_new', color: '#0ea5e9',
      content: `Symptoms:\n- Pain in ___________\n- Duration: ___\n\nDiagnosis:\n\n\nInvestigations:\n- X-ray ___________\n\nMedicines:\n1. Tab. Aceclofenac + Paracetamol — 1 tab BD (after meals) x 5 days\n2. Tab. Muscle Relaxant — 1 tab BD x 5 days\n3. Gel/Spray — Apply locally TDS\n\nAdvice:\n- Hot fomentation\n- Avoid heavy lifting\n- Rest the affected area\n- Physiotherapy if needed\n- Follow up after 1 week with X-ray\n`,
    },
    {
      name: 'Skin', icon: 'spa', color: '#d946ef',
      content: `Symptoms:\n- Rash / Itching\n- Location: ___________\n- Duration: ___\n\nDiagnosis:\n\n\nMedicines:\n1. Tab. Cetirizine 10mg — 1 tab OD at night\n2. Cream __________ — Apply BD locally\n3. \n\nAdvice:\n- Keep area clean and dry\n- Avoid scratching\n- Wear loose cotton clothes\n- Avoid allergens if identified\n- Follow up after 1 week\n`,
    },
  ];

  private readonly defaultTemplate = this.templates[0].content;

  constructor(
    private voiceService: VoiceRecorderService,
    private snackBar: MatSnackBar,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.prescriptionText = this.defaultTemplate;

    this.subscriptions.push(
      this.voiceService.isListening$.subscribe((v) => (this.isListening = v)),
      this.voiceService.isSupported$.subscribe((v) => (this.isSupported = v)),
      this.voiceService.error$.subscribe((v) => (this.voiceError = v)),
      this.voiceService.transcript$.subscribe((v) => (this.lastTranscript = v)),
      this.voiceService.activeField$.subscribe((v) => (this.activeField = v)),
      this.voiceService.fieldResult$.subscribe((result) => this.handleFieldResult(result))
    );
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach((s) => s.unsubscribe());
    this.voiceService.stopListening();
  }

  voiceFillField(fieldName: string): void {
    if (this.activeField === fieldName) {
      this.voiceService.stopListening();
      return;
    }
    if (this.isListening) {
      this.voiceService.stopListening();
      setTimeout(() => this.voiceService.startFieldListening(fieldName), 300);
    } else {
      this.voiceService.startFieldListening(fieldName);
    }
  }

  private handleFieldResult(result: string): void {
    const field = this.activeField;
    switch (field) {
      case 'patientName':
        this.patientName = result;
        break;
      case 'patientAge':
        this.patientAge = result.replace(/[^0-9]/g, '') || result;
        break;
      case 'patientMobile':
        this.patientMobile = result.replace(/[^0-9]/g, '') || result;
        break;
    }
    this.snackBar.open(`🎤 "${field}" filled by voice`, 'OK', { duration: 2000 });
  }

  applyTemplate(template: PrescriptionTemplate): void {
    this.activeTemplate = template.name;
    this.prescriptionText = template.content;
    this.snackBar.open(`📋 "${template.name}" template applied`, 'OK', { duration: 2000 });
  }

  toggleRecording(): void {
    if (this.isListening && !this.activeField) {
      this.voiceService.stopListening();
    } else {
      if (this.isListening) {
        this.voiceService.stopListening();
        setTimeout(() => this.voiceService.startListening(), 300);
      } else {
        this.voiceService.startListening();
      }
    }
  }

  insertTranscript(): void {
    if (this.lastTranscript) {
      this.prescriptionText += '\n' + this.lastTranscript.trim();
      this.voiceService.clearTranscript();
      this.lastTranscript = '';
      this.snackBar.open('✅ Voice text inserted', 'OK', { duration: 2000 });
    }
  }

  resetPrescription(): void {
    const tpl = this.templates.find((t) => t.name === this.activeTemplate);
    this.prescriptionText = tpl ? tpl.content : this.defaultTemplate;
    this.snackBar.open('🔄 Template reset', 'OK', { duration: 2000 });
  }

  getProfile(): DoctorProfile {
    const saved = localStorage.getItem('doctorProfile');
    if (saved) return JSON.parse(saved);
    return { doctorName: '', clinicName: '', phoneNumber: '', specialization: '', registrationNo: '' };
  }

  // ──────────── WhatsApp: Bilingual to Patient ────────────
  previewAndSendWhatsApp(): void {
    if (!this.patientMobile) {
      this.snackBar.open('Please enter patient mobile number', 'OK', { duration: 3000 });
      return;
    }

    const profile = this.getProfile();
    const message = this.formatBilingualMessage(profile);

    const dialogRef = this.dialog.open(PreviewDialogComponent, {
      width: '95vw',
      maxWidth: '520px',
      data: { message, patientName: this.patientName, patientMobile: this.patientMobile, isPharmacy: false },
    });

    dialogRef.afterClosed().subscribe((result: any) => {
      if (result?.confirmed) this.openWhatsApp(this.patientMobile, message);
    });
  }

  // ──────────── WhatsApp: To Pharmacy / Clinic ────────────
  sendToPharmacy(): void {
    const profile = this.getProfile();
    const message = this.formatPharmacyMessage(profile);

    const dialogRef = this.dialog.open(PreviewDialogComponent, {
      width: '95vw',
      maxWidth: '520px',
      data: { message, isPharmacy: true, pharmacyNumber: '' },
    });

    dialogRef.afterClosed().subscribe((result: any) => {
      if (result?.confirmed && result.pharmacyNumber) {
        this.openWhatsApp(result.pharmacyNumber, message);
      }
    });
  }

  /** Format bilingual message (English + Hindi) for patient */
  private formatBilingualMessage(profile: DoctorProfile): string {
    let msg = '';
    msg += `🩺 *${profile.doctorName || 'Doctor'}*\n`;
    msg += `🏥 ${profile.clinicName || ''}\n`;
    msg += `📅 Date / दिनांक: ${new Date().toLocaleDateString('en-IN')}\n`;
    msg += `━━━━━━━━━━━━━━━━━━\n\n`;
    msg += `नमस्ते ${this.patientName || 'Patient'} जी,\n`;
    msg += `Hello ${this.patientName || 'Patient'},\n\n`;
    msg += `आपका प्रिस्क्रिप्शन नीचे दिया गया है:\n`;
    msg += `Your prescription is given below:\n\n`;

    // Convert prescription text with Hindi labels
    const lines = this.prescriptionText.split('\n');
    for (const line of lines) {
      const trimmed = line.trim();
      // Check if it's a section header
      const hindiLabel = HINDI_MAP[trimmed];
      if (hindiLabel) {
        msg += `*${hindiLabel}*\n`;
      } else {
        // Check for advice lines that have Hindi translations
        const stripped = trimmed.replace(/^-\s*/, '');
        const hindiAdvice = HINDI_MAP[stripped];
        if (hindiAdvice) {
          msg += `- ${hindiAdvice}\n`;
        } else {
          msg += `${line}\n`;
        }
      }
    }

    msg += `\n━━━━━━━━━━━━━━━━━━\n`;
    msg += `📞 संपर्क / Contact: ${profile.phoneNumber || 'N/A'}\n`;
    msg += `⚠️ दवाइयाँ समय पर लें / Take medicines on time\n`;
    msg += `🙏 जल्दी स्वस्थ हों / Get well soon!\n`;
    msg += `\n_Sent via VaniCare_`;
    return msg;
  }

  /** Format message for pharmacy / clinic group */
  private formatPharmacyMessage(profile: DoctorProfile): string {
    let msg = '';
    msg += `🩺 *Prescription from ${profile.doctorName || 'Doctor'}*\n`;
    msg += `🏥 ${profile.clinicName || ''}\n`;
    msg += `📅 Date: ${new Date().toLocaleDateString('en-IN')}\n`;
    msg += `━━━━━━━━━━━━━━━━━━\n\n`;
    msg += `*Patient:* ${this.patientName || 'N/A'}\n`;
    msg += `*Age:* ${this.patientAge || 'N/A'}\n`;
    msg += `*Mobile:* ${this.patientMobile || 'N/A'}\n\n`;
    msg += this.prescriptionText;
    msg += `\n\n━━━━━━━━━━━━━━━━━━\n`;
    msg += `📞 Doctor: ${profile.phoneNumber || 'N/A'}\n`;
    msg += `Please prepare the medicines. / कृपया दवाइयाँ तैयार करें।\n`;
    msg += `\n_Sent via VaniCare_`;
    return msg;
  }

  private openWhatsApp(mobile: string, message: string): void {
    let num = mobile.replace(/\D/g, '');
    if (num.length === 10) num = '91' + num;
    window.open(`https://wa.me/${num}?text=${encodeURIComponent(message)}`, '_blank');
  }

  // ──────────── PDF Download (Fixed) ────────────
  downloadPDF(): void {
    try {
      const profile = this.getProfile();
      const doc = new jsPDF('p', 'mm', 'a4');
      const pw = doc.internal.pageSize.getWidth();
      const ph = doc.internal.pageSize.getHeight();
      const m = 20; // margin
      const cw = pw - m * 2; // content width
      let y = 0;

      // ── Header Background ──
      doc.setFillColor(102, 126, 234);
      doc.rect(0, 0, pw, 48, 'F');

      // Gradient-like second layer
      doc.setFillColor(118, 75, 162);
      doc.triangle(pw, 0, pw, 48, pw * 0.5, 48, 'F');

      // Doctor Name
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(22);
      doc.setFont('helvetica', 'bold');
      doc.text(profile.doctorName || 'Doctor', pw / 2, 16, { align: 'center' });

      // Clinic + Specialization
      doc.setFontSize(11);
      doc.setFont('helvetica', 'normal');
      let hy = 24;
      if (profile.clinicName) {
        doc.text(profile.clinicName, pw / 2, hy, { align: 'center' });
        hy += 6;
      }
      if (profile.specialization) {
        doc.text(profile.specialization, pw / 2, hy, { align: 'center' });
        hy += 6;
      }
      if (profile.phoneNumber) {
        doc.text(`Phone: ${profile.phoneNumber}`, pw / 2, hy, { align: 'center' });
        hy += 6;
      }
      if (profile.registrationNo) {
        doc.text(`Reg: ${profile.registrationNo}`, pw / 2, hy, { align: 'center' });
      }

      y = 56;

      // ── Date ──
      doc.setTextColor(120, 120, 120);
      doc.setFontSize(10);
      doc.text(`Date: ${new Date().toLocaleDateString('en-IN')}`, pw - m, y, { align: 'right' });

      // ── Blue line ──
      y += 4;
      doc.setDrawColor(102, 126, 234);
      doc.setLineWidth(0.8);
      doc.line(m, y, pw - m, y);
      y += 10;

      // ── Patient Info ──
      doc.setTextColor(30, 41, 59);
      doc.setFontSize(13);
      doc.setFont('helvetica', 'bold');
      doc.text('Patient Information', m, y);
      y += 8;

      doc.setFontSize(11);
      doc.setFont('helvetica', 'normal');
      const patientLines: string[] = [];
      if (this.patientName) patientLines.push(`Name: ${this.patientName}`);
      if (this.patientAge) patientLines.push(`Age: ${this.patientAge}`);
      if (this.patientMobile) patientLines.push(`Mobile: ${this.patientMobile}`);

      for (const pl of patientLines) {
        doc.text(pl, m, y);
        y += 6;
      }

      // ── Thin divider ──
      y += 3;
      doc.setDrawColor(220, 220, 220);
      doc.setLineWidth(0.3);
      doc.line(m, y, pw - m, y);
      y += 8;

      // ── Rx Symbol ──
      doc.setFontSize(26);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(102, 126, 234);
      doc.text('Rx', m, y);
      y += 10;

      // ── Prescription Content ──
      doc.setFontSize(11);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(30, 41, 59);

      const splitLines = doc.splitTextToSize(this.prescriptionText, cw);
      for (const line of splitLines) {
        if (y > ph - 30) {
          doc.addPage();
          y = 20;
        }

        // Bold section headers
        if (line.match(/^(Symptoms:|Diagnosis:|Medicines:|Advice:|Investigations:|Vitals:|Patient \(Child\):)/)) {
          doc.setFont('helvetica', 'bold');
          doc.setTextColor(102, 126, 234);
          doc.text(line, m, y);
          doc.setFont('helvetica', 'normal');
          doc.setTextColor(30, 41, 59);
        } else {
          doc.text(line, m, y);
        }
        y += 6;
      }

      // ── Footer ──
      const footerY = ph - 15;
      doc.setDrawColor(220, 220, 220);
      doc.setLineWidth(0.3);
      doc.line(m, footerY, pw - m, footerY);

      doc.setFontSize(8);
      doc.setTextColor(160, 160, 160);
      doc.text('Generated by VaniCare · This is a computer-generated prescription.', pw / 2, footerY + 5, { align: 'center' });

      // ── Save ──
      const safeName = (this.patientName || 'patient').replace(/[^a-zA-Z0-9]/g, '_');
      const dateStr = new Date().toISOString().slice(0, 10);
      doc.save(`Rx_${safeName}_${dateStr}.pdf`);

      this.snackBar.open('📄 PDF downloaded successfully!', 'OK', { duration: 3000 });
    } catch (err) {
      console.error('PDF generation error:', err);
      this.snackBar.open('❌ PDF download failed. Please try again.', 'OK', { duration: 4000 });
    }
  }
}
