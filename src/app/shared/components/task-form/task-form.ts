import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Subtask } from '../../models/subtask.model';
import { TaskCategory, TaskPriority } from '../../models/task.model';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-task-form',
  styleUrl: './task-form.scss',
  templateUrl: './task-form.html',
})
export class TaskForm {
  private readonly formBuilder = inject(FormBuilder).nonNullable;

  protected readonly form = this.formBuilder.group({
    title: [''],
    description: [''],
    dueDate: [''],
    priority: ['medium' as TaskPriority],
    category: this.formBuilder.control<TaskCategory | null>(null),
    assignedTo: [[] as number[]],
    subtasks: [[] as Subtask[]],
  });
}
