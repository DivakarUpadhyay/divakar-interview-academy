---
title: Components, templates and data binding
slug: components-templates-and-data-binding
grade: Basic
priority: High
---

```ts
import { Component, input, output, signal, computed } from "@angular/core";
import { CurrencyPipe } from "@angular/common";

@Component({
  selector: "app-order-card",
  imports: [CurrencyPipe],                        // standalone: import what the template uses
  template: `
    <div class="card" [class.paid]="order().status === 'paid'">
      <h3>#{{ order().id }}: {{ order().customer }}</h3>
      <p>{{ order().total | currency:'INR' }}</p>
      <input [value]="note()" (input)="note.set($any($event.target).value)" />
      <button (click)="select.emit(order().id)" [disabled]="busy()">Open</button>
    </div>`,
  styleUrl: "./order-card.scss",
})
export class OrderCard {
  order = input.required<Order>();                // signal input (v17.1+)
  select = output<number>();                      // output (v17.3+)
  note = signal("");
  busy = signal(false);
  isBig = computed(() => this.order().total > 10000);
}
```

| Binding | Syntax | Direction |
|---|---|---|
| Interpolation | `{{ value }}` | Component → view |
| Property binding | `[disabled]="isBusy"` | Component → view |
| Attribute/class/style | `[attr.aria-label]`, `[class.active]`, `[style.width.px]` | Component → view |
| Event binding | `(click)="save()"` | View → component |
| Two-way binding | `[(ngModel)]="name"` or `[(value)]` with `model()` | Both ("banana in a box") |

Classic decorators still work: `@Input()`, `@Output() select = new EventEmitter<number>()`.
