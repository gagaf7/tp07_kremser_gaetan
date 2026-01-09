import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Store, Select } from '@ngxs/store';
import { Observable } from 'rxjs';
import { PollutionState } from '../../shared/states/pollution-state';
import { GetPollutions, AddFavorite, RemoveFavorite, GetFavorites } from '../../shared/actions/pollution-actions';
import { Pollution } from '../model/pollution.model';

@Component({
  selector: 'app-affiche-pollution',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './affiche-pollution.html',
  styleUrls: ['./affiche-pollution.css']
})
export class AffichePollution implements OnInit {
  pollutions$: Observable<Pollution[]>;
  loading$: Observable<boolean>;
  favorites$: Observable<Pollution[]>;

  error: string | null = null;

  constructor(private store: Store) {
    this.pollutions$ = this.store.select(PollutionState.pollutions);
    this.loading$ = this.store.select(PollutionState.loading);
    this.favorites$ = this.store.select(PollutionState.favorites);
  }

  ngOnInit(): void {
    this.store.dispatch(new GetPollutions());
    this.store.dispatch(new GetFavorites());
  }

  toggleFavorite(pollution: Pollution): void {
    if (this.isFavorite(pollution.id)) {
      this.store.dispatch(new RemoveFavorite(pollution.id!));
    } else {
      this.store.dispatch(new AddFavorite(pollution.id!));
    }
  }

  isFavorite(pollutionId: number | undefined): boolean {
    if (!pollutionId) return false;
    const favorites = this.store.selectSnapshot(PollutionState.favorites);
    return favorites.some(p => p.id === pollutionId);
  }
}
