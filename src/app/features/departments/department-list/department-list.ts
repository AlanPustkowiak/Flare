import { Component, inject } from '@angular/core';
import { MatAnchor } from '@angular/material/button';
import { MatCard, MatCardContent, MatCardHeader, MatCardTitle } from '@angular/material/card';
import { MatIcon } from '@angular/material/icon';
import { MatProgressBar } from '@angular/material/progress-bar';
import { RouterLink } from '@angular/router';
import { PageHeader } from '../../../shared/page-header';
import { DepartmentApi } from '../department-api';

@Component({
  selector: 'app-department-list',
  imports: [
    RouterLink,
    MatAnchor,
    MatIcon,
    MatProgressBar,
    MatCard,
    MatCardHeader,
    MatCardTitle,
    MatCardContent,
    PageHeader,
  ],
  templateUrl: './department-list.html',
})
export default class DepartmentList {
  protected readonly departments = inject(DepartmentApi).list();
}
