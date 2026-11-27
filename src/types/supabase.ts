export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: '17.1';
  };
  public: {
    Tables: {
      admin_activity_logs: {
        Row: {
          action: string;
          admin_id: string;
          created_at: string;
          details: Json;
          entity_id: string | null;
          entity_type: string;
          id: string;
        };
        Insert: {
          action: string;
          admin_id?: string;
          created_at?: string;
          details?: Json;
          entity_id?: string | null;
          entity_type: string;
          id?: string;
        };
        Update: {
          action?: string;
          admin_id?: string;
          created_at?: string;
          details?: Json;
          entity_id?: string | null;
          entity_type?: string;
          id?: string;
        };
        Relationships: [];
      };
      admin_profiles: {
        Row: {
          created_at: string;
          email: string;
          full_name: string | null;
          id: string;
          role: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          email: string;
          full_name?: string | null;
          id: string;
          role?: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          email?: string;
          full_name?: string | null;
          id?: string;
          role?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      community_submissions: {
        Row: {
          attachment_name: string | null;
          attachment_path: string | null;
          attachment_size: number | null;
          attachment_type: string | null;
          category: string;
          contact: string;
          created_at: string;
          description: string;
          id: string;
          kind: string;
          name: string;
          place_name: string | null;
          reference_id: string;
          status: string;
        };
        Insert: {
          attachment_name?: string | null;
          attachment_path?: string | null;
          attachment_size?: number | null;
          attachment_type?: string | null;
          category: string;
          contact: string;
          created_at?: string;
          description: string;
          id?: string;
          kind: string;
          name: string;
          place_name?: string | null;
          reference_id: string;
          status?: string;
        };
        Update: {
          attachment_name?: string | null;
          attachment_path?: string | null;
          attachment_size?: number | null;
          attachment_type?: string | null;
          category?: string;
          contact?: string;
          created_at?: string;
          description?: string;
          id?: string;
          kind?: string;
          name?: string;
          place_name?: string | null;
          reference_id?: string;
          status?: string;
        };
        Relationships: [];
      };
      place_images: {
        Row: {
          caption: string | null;
          created_at: string;
          id: string;
          image_path: string;
          place_id: string;
          sort_order: number;
        };
        Insert: {
          caption?: string | null;
          created_at?: string;
          id?: string;
          image_path: string;
          place_id: string;
          sort_order?: number;
        };
        Update: {
          caption?: string | null;
          created_at?: string;
          id?: string;
          image_path?: string;
          place_id?: string;
          sort_order?: number;
        };
        Relationships: [
          {
            foreignKeyName: 'place_images_place_id_fkey';
            columns: ['place_id'];
            isOneToOne: false;
            referencedRelation: 'village_places';
            referencedColumns: ['id'];
          },
        ];
      };
      village_gallery: {
        Row: {
          captured_date: string | null;
          category: string;
          created_at: string;
          description: string;
          hindi_title: string | null;
          id: string;
          image_path: string;
          is_published: boolean;
          location_name: string | null;
          title: string;
          updated_at: string;
        };
        Insert: {
          captured_date?: string | null;
          category: string;
          created_at?: string;
          description?: string;
          hindi_title?: string | null;
          id?: string;
          image_path: string;
          is_published?: boolean;
          location_name?: string | null;
          title: string;
          updated_at?: string;
        };
        Update: {
          captured_date?: string | null;
          category?: string;
          created_at?: string;
          description?: string;
          hindi_title?: string | null;
          id?: string;
          image_path?: string;
          is_published?: boolean;
          location_name?: string | null;
          title?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      village_info: {
        Row: {
          body: string[];
          editable_note: string | null;
          eyebrow: string;
          hindi_title: string;
          id: string;
          is_published: boolean;
          sort_order: number;
          title: string;
          updated_at: string;
        };
        Insert: {
          body?: string[];
          editable_note?: string | null;
          eyebrow: string;
          hindi_title: string;
          id: string;
          is_published?: boolean;
          sort_order?: number;
          title: string;
          updated_at?: string;
        };
        Update: {
          body?: string[];
          editable_note?: string | null;
          eyebrow?: string;
          hindi_title?: string;
          id?: string;
          is_published?: boolean;
          sort_order?: number;
          title?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      village_locations: {
        Row: {
          address: string;
          category: string;
          coordinate_verified: boolean;
          created_at: string;
          description: string;
          fallback_theme: string;
          google_maps_url: string;
          highlights: string[];
          hindi_name: string | null;
          id: string;
          image: string;
          is_published: boolean;
          latitude: number | null;
          longitude: number | null;
          name: string;
          opening_hours: string | null;
          phone: string | null;
          slug: string;
          sort_order: number;
          updated_at: string;
          verification_note: string | null;
          verification_status: string;
          verified: boolean;
        };
        Insert: {
          address: string;
          category: string;
          coordinate_verified?: boolean;
          created_at?: string;
          description: string;
          fallback_theme: string;
          google_maps_url: string;
          highlights?: string[];
          hindi_name?: string | null;
          id: string;
          image: string;
          is_published?: boolean;
          latitude?: number | null;
          longitude?: number | null;
          name: string;
          opening_hours?: string | null;
          phone?: string | null;
          slug: string;
          sort_order?: number;
          updated_at?: string;
          verification_note?: string | null;
          verification_status?: string;
          verified?: boolean;
        };
        Update: {
          address?: string;
          category?: string;
          coordinate_verified?: boolean;
          created_at?: string;
          description?: string;
          fallback_theme?: string;
          google_maps_url?: string;
          highlights?: string[];
          hindi_name?: string | null;
          id?: string;
          image?: string;
          is_published?: boolean;
          latitude?: number | null;
          longitude?: number | null;
          name?: string;
          opening_hours?: string | null;
          phone?: string | null;
          slug?: string;
          sort_order?: number;
          updated_at?: string;
          verification_note?: string | null;
          verification_status?: string;
          verified?: boolean;
        };
        Relationships: [];
      };
      village_places: {
        Row: {
          address: string;
          category: string;
          created_at: string;
          description: string;
          featured_image: string | null;
          id: string;
          is_featured: boolean;
          is_published: boolean;
          latitude: number | null;
          longitude: number | null;
          name: string;
          name_hi: string | null;
          short_description: string;
          slug: string;
          updated_at: string;
          village_area: string;
        };
        Insert: {
          address: string;
          category: string;
          created_at?: string;
          description: string;
          featured_image?: string | null;
          id?: string;
          is_featured?: boolean;
          is_published?: boolean;
          latitude?: number | null;
          longitude?: number | null;
          name: string;
          name_hi?: string | null;
          short_description: string;
          slug: string;
          updated_at?: string;
          village_area?: string;
        };
        Update: {
          address?: string;
          category?: string;
          created_at?: string;
          description?: string;
          featured_image?: string | null;
          id?: string;
          is_featured?: boolean;
          is_published?: boolean;
          latitude?: number | null;
          longitude?: number | null;
          name?: string;
          name_hi?: string | null;
          short_description?: string;
          slug?: string;
          updated_at?: string;
          village_area?: string;
        };
        Relationships: [];
      };
      donations: {
        Row: {
          amount_inr: number;
          amount_paise: number;
          checkout_url: string | null;
          created_at: string;
          currency: string;
          donor_email: string | null;
          donor_name: string;
          donor_phone: string;
          failure_reason: string | null;
          gateway: string;
          id: string;
          is_verified: boolean;
          notes: string | null;
          order_id: string;
          paid_at: string | null;
          payment_id: string | null;
          payment_method: string | null;
          payment_status: string;
          purpose: string;
          receipt_number: string;
          settlement_status: string;
          updated_at: string;
          utr: string | null;
          verified_at: string | null;
        };
        Insert: {
          amount_inr?: number;
          amount_paise: number;
          checkout_url?: string | null;
          created_at?: string;
          currency?: string;
          donor_email?: string | null;
          donor_name: string;
          donor_phone: string;
          failure_reason?: string | null;
          gateway?: string;
          id?: string;
          is_verified?: boolean;
          notes?: string | null;
          order_id: string;
          paid_at?: string | null;
          payment_id?: string | null;
          payment_method?: string | null;
          payment_status?: string;
          purpose: string;
          receipt_number: string;
          settlement_status?: string;
          updated_at?: string;
          utr?: string | null;
          verified_at?: string | null;
        };
        Update: {
          amount_inr?: number;
          amount_paise?: number;
          checkout_url?: string | null;
          created_at?: string;
          currency?: string;
          donor_email?: string | null;
          donor_name?: string;
          donor_phone?: string;
          failure_reason?: string | null;
          gateway?: string;
          id?: string;
          is_verified?: boolean;
          notes?: string | null;
          order_id?: string;
          paid_at?: string | null;
          payment_id?: string | null;
          payment_method?: string | null;
          payment_status?: string;
          purpose?: string;
          receipt_number?: string;
          settlement_status?: string;
          updated_at?: string;
          utr?: string | null;
          verified_at?: string | null;
        };
        Relationships: [];
      };
      payment_transactions: {
        Row: {
          amount_paise: number;
          created_at: string;
          currency: string;
          donation_id: string;
          event_type: string;
          gateway_event_id: string;
          gateway_order_id: string;
          gateway_payment_id: string;
          id: string;
          payment_status: string;
          settlement_status: string;
          utr: string | null;
        };
        Insert: {
          amount_paise: number;
          created_at?: string;
          currency?: string;
          donation_id: string;
          event_type: string;
          gateway_event_id: string;
          gateway_order_id: string;
          gateway_payment_id: string;
          id?: string;
          payment_status: string;
          settlement_status: string;
          utr?: string | null;
        };
        Update: {
          amount_paise?: number;
          created_at?: string;
          currency?: string;
          donation_id?: string;
          event_type?: string;
          gateway_event_id?: string;
          gateway_order_id?: string;
          gateway_payment_id?: string;
          id?: string;
          payment_status?: string;
          settlement_status?: string;
          utr?: string | null;
        };
        Relationships: [];
      };
      webhook_deliveries: {
        Row: {
          delivery_id: string;
          error_message: string | null;
          event_type: string;
          id: string;
          order_id: string | null;
          payload: Json;
          processed_at: string | null;
          processing_status: string;
          received_at: string;
          signature_valid: boolean;
        };
        Insert: {
          delivery_id: string;
          error_message?: string | null;
          event_type: string;
          id?: string;
          order_id?: string | null;
          payload?: Json;
          processed_at?: string | null;
          processing_status?: string;
          received_at?: string;
          signature_valid?: boolean;
        };
        Update: {
          delivery_id?: string;
          error_message?: string | null;
          event_type?: string;
          id?: string;
          order_id?: string | null;
          payload?: Json;
          processed_at?: string | null;
          processing_status?: string;
          received_at?: string;
          signature_valid?: boolean;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      get_public_donation_summary: {
        Args: Record<PropertyKey, never>;
        Returns: Json;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};
