import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PartitaPage } from './partita.page';

describe('PartitaPage', () => {
  let component: PartitaPage;
  let fixture: ComponentFixture<PartitaPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(PartitaPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
