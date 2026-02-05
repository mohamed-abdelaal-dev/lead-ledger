import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { Button } from 'primeng/button';

@Component({
    selector: 'app-header',
    standalone: true,
    imports: [RouterLink, RouterLinkActive, Button],
    templateUrl: './header.component.html',
    styleUrl: './header.component.scss',
})
export class HeaderComponent { }
