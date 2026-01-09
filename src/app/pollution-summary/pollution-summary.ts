import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { Pollution } from '../model/pollution.model';
import { PollutionService } from '../service/pollution';
import { Store } from '@ngxs/store';
import { DeletePollution, AddFavorite, RemoveFavorite } from '../../shared/actions/pollution-actions';
import { PollutionState } from '../../shared/states/pollution-state';

@Component({
  selector: 'app-pollution-summary',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './pollution-summary.html',
  styleUrls: ['./pollution-summary.css']
})
export class PollutionSummaryComponent implements OnInit {
  pollution: Pollution | null = null;
  loading = true;
  error: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private pollutionService: PollutionService,
    private store: Store
  ) {}

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      const id = params['id'];
      if (id) {
        this.loadPollution(id);
      }
    });
  }

  loadPollution(id: number): void {
    this.loading = true;
    this.error = null;
    this.pollutionService.getPollutionById(id).subscribe({
      next: (data) => {
        this.pollution = data;
        this.loading = false;
      },
      error: (err) => {
        console.error('Erreur:', err);
        this.error = 'Pollution non trouvée';
        this.loading = false;
      }
    });
  }

  deletePollution(): void {
    if (!this.pollution || !this.pollution.id) return;

    if (confirm('Êtes-vous sûr de vouloir supprimer ce signalement ?')) {
      this.store.dispatch(new DeletePollution(this.pollution.id)).subscribe({
        next: () => {
          console.log('Pollution supprimée via NGXS');
          this.router.navigate(['/pollutions']);
        },
        error: (err) => {
          console.error('Erreur suppression', err);
          alert('Erreur lors de la suppression');
        }
      });
    }
  }

  isFavorite(): boolean {
    if (!this.pollution || !this.pollution.id) return false;
    const favorites = this.store.selectSnapshot(PollutionState.favorites);
    return favorites.some(p => p.id === this.pollution!.id);
  }

  toggleFavorite(): void {
    if (!this.pollution || !this.pollution.id) return;
    
    if (this.isFavorite()) {
      this.store.dispatch(new RemoveFavorite(this.pollution.id));
    } else {
      this.store.dispatch(new AddFavorite(this.pollution.id));
    }
  }

  goBack(): void {
    this.router.navigate(['/pollutions']);
  }
}    