import { Injectable, inject, signal } from '@angular/core';
import { AVATAR_COLORS } from '../../shared/models/contact-colors.data';
import { SupabaseService } from './supabase';
import { Contact } from '../../shared/models/contact.model';
import { ToastService } from './toast';

@Injectable({
  providedIn: 'root',
})
export class ContactService {
  private supabaseService = inject(SupabaseService).client;
  private toastService = inject(ToastService);

  readonly contacts = signal<Contact[]>([]);
  readonly isSaving = signal(false);

  constructor() {
    void this.loadContacts();
  }

  async loadContacts(): Promise<void> {
    try {
      this.contacts.set(await this.fetchContacts());
    } catch (error: unknown) {
      this.showError('Failed to load contacts:', error);
    }
  }

  async createContact(contact: Omit<Contact, 'id' | 'color'>): Promise<Contact | null> {
    return this.runSaving(async () => {
      const normalizedContact = {
        ...contact,
        name: contact.name.trim(),
        email: contact.email.trim().toLowerCase(),
        phone: contact.phone.trim(),
        color: this.pickAvatarColor(),
      };

      const created = await this.insertContact(normalizedContact);
      this.contacts.update((contacts) => [...contacts, created]);
      this.toastService.showToast('Contact successfully created');
      return created;
    }, null);
  }

  async updateContact(
    id: number,
    changes: Partial<Omit<Contact, 'id'>>,
  ): Promise<Contact | null> {
    return this.runSaving<Contact | null>(async () => {
      const normalizedChanges = { ...changes };

      if (normalizedChanges.name !== undefined) {
        normalizedChanges.name = normalizedChanges.name.trim();
      }
      if (normalizedChanges.email !== undefined) {
        normalizedChanges.email = normalizedChanges.email.trim().toLowerCase();
      }
      if (normalizedChanges.phone !== undefined) {
        normalizedChanges.phone = normalizedChanges.phone.trim();
      }
      if (normalizedChanges.color !== undefined) {
        normalizedChanges.color = normalizedChanges.color.trim();
      }

      const updated = await this.saveContactChanges(id, normalizedChanges);

      this.contacts.update((contacts) =>
        contacts.map((contact) => (contact.id === id ? updated : contact)),
      );
      this.toastService.showToast('Contact successfully updated');
      return updated;
    }, null);
  }

  async deleteContact(id: number): Promise<boolean> {
    return this.runSaving<boolean>(async () => {
      await this.removeContact(id);
      this.contacts.update((contacts) => contacts.filter((contact) => contact.id !== id));
      this.toastService.showToast('Contact successfully deleted');
      return true;
    }, false);
  }

  private async fetchContacts(): Promise<Contact[]> {
    const { data, error } = await this.supabaseService.from('contacts').select('*').order('name');

    if (error) throw error;
    return data ?? [];
  }

  private async insertContact(contact: Omit<Contact, 'id'>): Promise<Contact> {
    const { data, error } = await this.supabaseService
      .from('contacts')
      .insert(contact)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  private async saveContactChanges(
    id: number,
    changes: Partial<Omit<Contact, 'id'>>,
  ): Promise<Contact> {
    const { data, error } = await this.supabaseService
      .from('contacts')
      .update(changes)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  private async removeContact(id: number): Promise<void> {
    const { error } = await this.supabaseService.from('contacts').delete().eq('id', id);

    if (error) throw error;
  }

  private async runSaving<T>(operation: () => Promise<T>, fallback: T): Promise<T> {
    this.isSaving.set(true);
    try {
      return await operation();
    } catch (error: unknown) {
      this.showError('Contact operation failed:', error);
      return fallback;
    } finally {
      this.isSaving.set(false);
    }
  }
  private pickAvatarColor(): string {
    const index = Math.floor(Math.random() * AVATAR_COLORS.length);
    return AVATAR_COLORS[index];
  }

  private showError(message: string, error: unknown): void {
    this.toastService.showToast('Something went wrong. Please try again.');
  }
}
