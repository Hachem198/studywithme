import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'timeAgo' })
export class TimeAgoPipe implements PipeTransform {
  transform(value: string | null): string {
    if (!value) {
      return '';
    }
    const then = new Date(value).getTime();
    if (Number.isNaN(then)) {
      return '';
    }
    const seconds = Math.round((Date.now() - then) / 1000);
    if (seconds < 60) {
      return "à l'instant";
    }
    const minutes = Math.round(seconds / 60);
    if (minutes < 60) {
      return `il y a ${minutes} min`;
    }
    const hours = Math.round(minutes / 60);
    if (hours < 24) {
      return `il y a ${hours} h`;
    }
    const days = Math.round(hours / 24);
    if (days < 7) {
      return `il y a ${days} j`;
    }
    return new Intl.DateTimeFormat('fr', { dateStyle: 'medium' }).format(new Date(value));
  }
}
