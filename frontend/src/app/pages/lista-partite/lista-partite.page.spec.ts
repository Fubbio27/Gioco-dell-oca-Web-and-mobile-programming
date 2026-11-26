import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ListaPartitePage } from './lista-partite.page';

describe('ListaPartitePage', () => {
  let component: ListaPartitePage;
  let fixture: ComponentFixture<ListaPartitePage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(ListaPartitePage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
