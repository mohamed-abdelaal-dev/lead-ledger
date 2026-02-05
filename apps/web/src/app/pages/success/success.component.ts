import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button } from 'primeng/button';
import { Card } from 'primeng/card';

@Component({
  selector: 'app-success',
  standalone: true,
  imports: [RouterLink, Button, Card],
  templateUrl: './success.component.html',
  styleUrl: './success.component.scss',
})
export class SuccessComponent { }
