import { Injectable, inject, signal } from '@angular/core';
import { SupabaseService } from './supabase';
import { Contact } from '../../shared/models/contact.model';

@Injectable({
    providedIn: 'root'
})
export class ContactService {
    private supabaseService = inject(SupabaseService).client;
    readonly contacts = signal<Contact[]>([]);
    readonly isSaving = signal(false);

    constructor() {
        this.loadContacts().catch((error: unknown) => {
            console.error('Failed to load contacts:', error);
        });
    }

    async loadContacts(): Promise<void> {
        const { data, error } = await this.supabaseService
            .from('contacts')
            .select('*')
            .order('name');

        if (error) throw error;
        this.contacts.set(data ?? []);
    }

    async createContact(contact: Omit<Contact, 'id'>): Promise<Contact> {
        this.isSaving.set(true);

        try {
            const { data, error } = await this.supabaseService
                .from('contacts')
                .insert(contact)
                .select()
                .single();

            if (error) throw error;

            this.contacts.update((contacts) => [...contacts, data]);
            return data;
        } finally {
            this.isSaving.set(false);
        }
    }

    async updateContact(
        id: number,
        changes: Partial<Omit<Contact, 'id'>>,
    ): Promise<void> {
        this.isSaving.set(true);
        try {
            const { data, error } = await this.supabaseService
                .from('contacts')
                .update(changes)
                .eq('id', id)
                .select()
                .single();

            if (error) throw error;

            this.contacts.update((contacts) =>
                contacts.map((contact) => contact.id === id ? data : contact),
            );
        } finally {
            this.isSaving.set(false);
        }
    }

    async deleteContact(id: number): Promise<void> {
        this.isSaving.set(true);

        try {
            const { error } = await this.supabaseService
                .from('contacts')
                .delete()
                .eq('id', id);

            if (error) throw error;

            this.contacts.update((contacts) =>
                contacts.filter((contact) => contact.id !== id),
            );
        } finally {
            this.isSaving.set(false);
        }
    }


}