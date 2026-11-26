import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CreaPartitaPage } from './crea-partita.page';

describe('CreaPartitaPage', () => {
  let component: CreaPartitaPage;
  let fixture: ComponentFixture<CreaPartitaPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(CreaPartitaPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
