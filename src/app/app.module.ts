import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouteReuseStrategy } from '@angular/router';

import { IonicModule, IonicRouteStrategy } from '@ionic/angular';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { SplashPageModule } from './splash/splash.module';
import { LoginPageModule } from './login/login.module';
import { HomePageModule } from './home/home.module';
import { CreateActivityPageModule } from './create-activity/create-activity.module';
import { StatisticsPageModule } from './statistics/statistics.module';
import { HistoryPageModule } from './history/history.module';
import { ProfilePageModule } from './profile/profile.module';

@NgModule({
  declarations: [AppComponent],
  imports: [
    BrowserModule,
    IonicModule.forRoot(),
    AppRoutingModule,
    SplashPageModule,
    LoginPageModule,
    HomePageModule,
    CreateActivityPageModule,
    StatisticsPageModule,
    HistoryPageModule,
    ProfilePageModule
  ],
  providers: [{ provide: RouteReuseStrategy, useClass: IonicRouteStrategy }],
  bootstrap: [AppComponent],
})
export class AppModule {}
