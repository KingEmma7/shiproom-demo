/** Generated from Cursor Ghana Build OS via Supabase MCP — do not edit by hand. */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      activity_events: {
        Row: {
          actor_profile_id: string | null;
          created_at: string;
          event_type: Database["public"]["Enums"]["activity_event_type"];
          id: string;
          message: string;
          project_id: string | null;
        };
        Insert: {
          actor_profile_id?: string | null;
          created_at?: string;
          event_type: Database["public"]["Enums"]["activity_event_type"];
          id?: string;
          message: string;
          project_id?: string | null;
        };
        Update: {
          actor_profile_id?: string | null;
          created_at?: string;
          event_type?: Database["public"]["Enums"]["activity_event_type"];
          id?: string;
          message?: string;
          project_id?: string | null;
        };
        Relationships: [];
      };
      help_requests: {
        Row: {
          claimed_by: string | null;
          created_at: string;
          description: string;
          id: string;
          project_id: string;
          status: Database["public"]["Enums"]["help_request_status"];
          title: string;
          updated_at: string;
        };
        Insert: {
          claimed_by?: string | null;
          created_at?: string;
          description: string;
          id?: string;
          project_id: string;
          status?: Database["public"]["Enums"]["help_request_status"];
          title: string;
          updated_at?: string;
        };
        Update: {
          claimed_by?: string | null;
          created_at?: string;
          description?: string;
          id?: string;
          project_id?: string;
          status?: Database["public"]["Enums"]["help_request_status"];
          title?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      profiles: {
        Row: {
          created_at: string;
          full_name: string;
          id: string;
          mentor_is_available: boolean;
          role: Database["public"]["Enums"]["user_role"];
        };
        Insert: {
          created_at?: string;
          full_name: string;
          id: string;
          mentor_is_available?: boolean;
          role?: Database["public"]["Enums"]["user_role"];
        };
        Update: {
          created_at?: string;
          full_name?: string;
          id?: string;
          mentor_is_available?: boolean;
          role?: Database["public"]["Enums"]["user_role"];
        };
        Relationships: [];
      };
      projects: {
        Row: {
          created_at: string;
          demo_ready: boolean;
          description: string;
          help_needed: boolean;
          help_summary: string | null;
          id: string;
          owner_profile_id: string;
          project_name: string;
          shipped: boolean;
          stage: Database["public"]["Enums"]["project_stage"];
          team_name: string;
          track: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          demo_ready?: boolean;
          description: string;
          help_needed?: boolean;
          help_summary?: string | null;
          id?: string;
          owner_profile_id: string;
          project_name: string;
          shipped?: boolean;
          stage?: Database["public"]["Enums"]["project_stage"];
          team_name: string;
          track?: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          demo_ready?: boolean;
          description?: string;
          help_needed?: boolean;
          help_summary?: string | null;
          id?: string;
          owner_profile_id?: string;
          project_name?: string;
          shipped?: boolean;
          stage?: Database["public"]["Enums"]["project_stage"];
          team_name?: string;
          track?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: {
      activity_event_type:
        | "project_added"
        | "project_edited"
        | "stage_changed"
        | "help_requested"
        | "help_claimed"
        | "help_resolved"
        | "demo_ready"
        | "shipped";
      help_request_status: "open" | "claimed" | "resolved";
      project_stage:
        | "idea"
        | "building"
        | "needs_help"
        | "polishing"
        | "demo_ready"
        | "shipped";
      user_role: "visitor" | "builder" | "mentor" | "organizer";
    };
    CompositeTypes: Record<string, never>;
  };
};

export type Tables<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Row"];

export type Enums<T extends keyof Database["public"]["Enums"]> =
  Database["public"]["Enums"][T];
