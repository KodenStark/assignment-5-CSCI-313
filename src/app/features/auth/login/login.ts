import { Component } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from "@angular/forms"
import { CommonModule } from '@angular/common';
import { Auth } from '../../../core/services/auth';
import { MatFormFieldModule } from '@angular/material/form-field'
import { MatInputModule } from '@angular/material/input'
import { MatButtonModule } from '@angular/material/button'


@Component({
  selector: 'app-login',
  imports: [FormsModule, CommonModule, MatButtonModule, MatFormFieldModule, MatInputModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  email = '';
  password = '';
  error = '';

  constructor(private authService: Auth, private router: Router,){}

  async onLogin(){
    if (!this.email || !this.password) {
      this.error = 'Please fill in all fields.';
      return;
    }
    try{
      await this.authService.login(this.email, this.password);
      this.router.navigate(['/dashboard']);
    }catch(err: any){
      this.error = err.messgage;
    }
  }
}
