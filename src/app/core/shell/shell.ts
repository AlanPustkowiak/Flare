import { NgOptimizedImage } from '@angular/common';
import { Component } from '@angular/core';
import { MatIconButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatTabLink, MatTabNav, MatTabNavPanel } from '@angular/material/tabs';
import { MatToolbar } from '@angular/material/toolbar';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-shell',
  imports: [
    NgOptimizedImage,
    RouterLink,
    RouterLinkActive,
    RouterOutlet,
    MatToolbar,
    MatTabNav,
    MatTabLink,
    MatTabNavPanel,
    MatIconButton,
    MatIcon,
  ],
  templateUrl: './shell.html',
})
export default class Shell {
  protected readonly links = [
    { path: '/employees', label: 'Pracownicy' },
    { path: '/departments', label: 'Departamenty' },
  ];
}
