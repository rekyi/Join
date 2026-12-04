import { Injectable, inject, signal } from '@angular/core';
import { SupabaseService } from './supabase';
import { Contact } from '../../shared/models/contact.model';
import { ToastService } from './toast';

@Injectable({
    providedIn: 'root'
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

    async createContact(
        contact: Omit<Contact, 'id'>,
    ): Promise<Contact | null> {
        return this.runSaving(
            async () => {
                const created = await this.insertContact(contact);
                this.contacts.update((contacts) => [...contacts, created]);
                this.toastService.showToast('Contact successfully created');
                return created;
            },
            null,
        );
    }

    async updateContact(
        id: number,
        changes: Partial<Omit<Contact, 'id'>>,
    ): Promise<void> {
        return this.runSaving<void>(
            async () => {
                const updated = await this.saveContactChanges(id, changes);
                this.contacts.update((contacts) =>
                    contacts.map((contact) => contact.id === id ? updated : contact),
                );
                this.toastService.showToast('Contact successfully updated');
            },
            undefined,
        );
    }

    async deleteContact(id: number): Promise<void> {
        return this.runSaving<void>(
            async () => {
                await this.removeContact(id);
                this.contacts.update((contacts) =>
                    contacts.filter((contact) => contact.id !== id),
                );
                this.toastService.showToast('Contact successfully deleted');
            },
            undefined,
        );
    }

    private async fetchContacts(): Promise<Contact[]> {
        const { data, error } = await this.supabaseService
            .from('contacts')
            .select('*')
            .order('name');

        if (error) throw error;
        return data ?? [];
    }

    private async insertContact(
        contact: Omit<Contact, 'id'>,
    ): Promise<Contact> {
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
        const { error } = await this.supabaseService
            .from('contacts')
            .delete()
            .eq('id', id);

        if (error) throw error;
    }

    private async runSaving<T>(
        operation: () => Promise<T>,
        fallback: T,
    ): Promise<T> {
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

    private showError(message: string, error: unknown): void {
        console.error(message, error);
        this.toastService.showToast('Something went wrong. Please try again.');
    }
}