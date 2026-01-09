import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Pollution } from '../model/pollution.model';
import { ActivatedRoute, Router } from '@angular/router';
import { Store } from '@ngxs/store';
import { AddPollution, UpdatePollution } from '../../shared/actions/pollution-actions';
import { PollutionService } from '../service/pollution';

@Component({
  selector: 'app-pollution-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './pollution-form.html',
  styleUrls: ['./pollution-form.css']
})
export class PollutionFormComponent implements OnInit {
  // On n'utilise plus @Output car on est une page routée
  types = ['Plastique', 'Chimique', 'Dépôt sauvage', 'Eau', 'Air', 'Autre'];

  form: FormGroup;
  today: string;
  isEditMode = false;
  pollutionId: number | null = null;
  loading = false;

  constructor(
    private fb: FormBuilder, 
    private router: Router,
    private route: ActivatedRoute,
    private store: Store,
    private pollutionService: PollutionService
  ) {
    this.today = new Date().toISOString().split('T')[0];
    this.form = this.fb.group({
      titre: ['', Validators.required],
      type: ['', Validators.required],
      description: ['', Validators.required],
      dateObservation: ['', Validators.required],
      lieu: ['', Validators.required],
      latitude: ['', [Validators.required, Validators.pattern(/^[-+]?\d+(\.\d+)?$/), Validators.min(-90), Validators.max(90)]],
      longitude: ['', [Validators.required, Validators.pattern(/^[-+]?\d+(\.\d+)?$/), Validators.min(-180), Validators.max(180)]],
      photoUrl: ['']
    });
  }

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      if (params['id']) {
        this.isEditMode = true;
        this.pollutionId = +params['id'];
        this.loadPollution(this.pollutionId);
      }
    });
  }

  loadPollution(id: number): void {
    this.loading = true;
    this.pollutionService.getPollutionById(id).subscribe({
      next: (p) => {
        this.form.patchValue({
          titre: p.titre,
          type: p.type,
          description: p.description,
          dateObservation: p.dateObservation,
          lieu: p.lieu,
          latitude: p.latitude,
          longitude: p.longitude,
          photoUrl: p.photoUrl
        });
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading pollution', err);
        this.router.navigate(['/pollutions']);
        this.loading = false;
      }
    });
  }

  get formControls() {
    return this.form.controls;
  }

  submitDeclaration(): void {
    if (!this.form) { return; }
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    const payload: Pollution = {
      titre: (value.titre || '').trim(),
      type: value.type,
      description: (value.description || '').trim(),
      dateObservation: value.dateObservation,
      lieu: (value.lieu || '').trim(),
      latitude: Number(value.latitude),
      longitude: Number(value.longitude),
      photoUrl: value.photoUrl ? value.photoUrl.trim() : undefined
    };

    if (this.isEditMode && this.pollutionId) {
      this.store.dispatch(new UpdatePollution(payload, this.pollutionId)).subscribe({
        next: () => {
          console.log('Pollution mise à jour');
          this.router.navigate(['/pollutions', this.pollutionId]);
        },
        error: (err) => {
          console.error(err);
          alert('Erreur lors de la modification');
        }
      });
    } else {
      this.store.dispatch(new AddPollution(payload)).subscribe({
        next: () => {
          console.log('Pollution créée avec succès via NGXS');
          this.router.navigate(['/pollutions']);
        },
        error: (err) => {
          console.error('Erreur lors de la création', err);
          alert('Erreur lors de l\'enregistrement de la pollution');
        }
      });
    }
  }

  onGoToList(): void {
    this.router.navigate(['/pollutions']);
  }
}
