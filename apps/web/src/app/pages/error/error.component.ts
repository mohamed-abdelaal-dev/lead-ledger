import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button } from 'primeng/button';
import { Card } from 'primeng/card';

@Component({
  selector: 'app-error',
  standalone: true,
  imports: [RouterLink, Button, Card],
  templateUrl: './error.component.html',
  styleUrl: './error.component.scss',
})
export class ErrorComponent { }
