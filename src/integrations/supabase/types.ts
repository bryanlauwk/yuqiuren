export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      players: {
        Row: {
          avatar_crop_x: number | null
          avatar_crop_y: number | null
          avatar_url: string | null
          created_at: string
          full_avatar_url: string | null
          id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          avatar_crop_x?: number | null
          avatar_crop_y?: number | null
          avatar_url?: string | null
          created_at?: string
          full_avatar_url?: string | null
          id?: string
          name: string
        }
        Update: {
          avatar_crop_x?: number | null
          avatar_crop_y?: number | null
          avatar_url?: string | null
          created_at?: string
          full_avatar_url?: string | null
          id?: string
          name?: string
        }
        Relationships: []
      }
      season_wraps: {
        Row: {
          final_session_id: string
          year: number
        }
        ComputedFields: never
        Insert: {
          final_session_id: string
          year: number
        }
        Update: {
          final_session_id?: string
          year?: number
        }
        Relationships: [
          {
            foreignKeyName: "season_wraps_final_session_id_fkey"
            columns: ["final_session_id"]
            isOneToOne: false
            referencedRelation: "tournament_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      session_highlights: {
        Row: {
          created_at: string
          id: string
          session_id: string
          sort_order: number
          title: string | null
          youtube_url: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          session_id: string
          sort_order?: number
          title?: string | null
          youtube_url: string
        }
        Update: {
          created_at?: string
          id?: string
          session_id?: string
          sort_order?: number
          title?: string | null
          youtube_url?: string
        }
        Relationships: [
          {
            foreignKeyName: "session_highlights_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "tournament_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      session_photos: {
        Row: {
          created_at: string
          id: string
          photo_url: string
          session_id: string
          storage_path: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          photo_url: string
          session_id: string
          storage_path?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          photo_url?: string
          session_id?: string
          storage_path?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "session_photos_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "tournament_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      session_results: {
        Row: {
          base_points: number
          created_at: string
          id: string
          player_id: string
          result_type: string
          session_id: string
          streak_bonus: number
          total_points: number
        }
        ComputedFields: never
        Insert: {
          base_points: number
          created_at?: string
          id?: string
          player_id: string
          result_type: string
          session_id: string
          streak_bonus?: number
          total_points: number
        }
        Update: {
          base_points?: number
          created_at?: string
          id?: string
          player_id?: string
          result_type?: string
          session_id?: string
          streak_bonus?: number
          total_points?: number
        }
        Relationships: [
          {
            foreignKeyName: "session_results_player_id_fkey"
            columns: ["player_id"]
            isOneToOne: false
            referencedRelation: "players"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "session_results_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "tournament_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      tournament_sessions: {
        Row: {
          created_at: string
          group_photo_url: string | null
          id: string
          name: string | null
          session_date: string
          session_type: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          group_photo_url?: string | null
          id?: string
          name?: string | null
          session_date: string
          session_type: string
        }
        Update: {
          created_at?: string
          group_photo_url?: string | null
          id?: string
          name?: string | null
          session_date?: string
          session_type?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      season_summaries: {
        Row: {
          final_date: string | null
          matches: number | null
          players: Json | null
          year: number | null
        }
        ComputedFields: never
        Relationships: []
      }
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      app_role: "admin" | "user"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "user"],
    },
  },
} as const
