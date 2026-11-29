export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1";
  };
  public: {
    Tables: {
      metal_rates: {
        Row: {
          gold_18k_buy: number;
          gold_18k_daily: number | null;
          gold_18k_sell: number;
          gold_22k_buy: number;
          gold_22k_daily: number | null;
          gold_22k_sell: number;
          gold_24k_buy: number;
          gold_24k_daily: number | null;
          gold_24k_sell: number;
          id: number;
          silver_buy: number;
          silver_daily: number | null;
          silver_sell: number;
          updated_at: string;
        };
        Insert: {
          gold_18k_buy?: number;
          gold_18k_daily?: number | null;
          gold_18k_sell?: number;
          gold_22k_buy?: number;
          gold_22k_daily?: number | null;
          gold_22k_sell?: number;
          gold_24k_buy?: number;
          gold_24k_daily?: number | null;
          gold_24k_sell?: number;
          id?: number;
          silver_buy?: number;
          silver_daily?: number | null;
          silver_sell?: number;
          updated_at?: string;
        };
        Update: {
          gold_18k_buy?: number;
          gold_18k_daily?: number | null;
          gold_18k_sell?: number;
          gold_22k_buy?: number;
          gold_22k_daily?: number | null;
          gold_22k_sell?: number;
          gold_24k_buy?: number;
          gold_24k_daily?: number | null;
          gold_24k_sell?: number;
          id?: number;
          silver_buy?: number;
          silver_daily?: number | null;
          silver_sell?: number;
          updated_at?: string;
        };
        Relationships: [];
      };
      products: {
        Row: {
          additional_charge: number;
          tax_percent: number | null;
          final_price_override: number | null;
          price_visibility: string;
          sku: string | null;
          description: string | null;
          collection: string | null;
          video_url: string | null;
          publication_status: string;
          availability: string;
          stock_quantity: number | null;
          featured: boolean;
          new_arrival: boolean;
          created_at: string;
          id: string;
          image_url: string;
          making_charge: number;
          metal: string;
          name: string;
          section: string;
          sort_order: number;
          weight_g: number;
        };
        Insert: {
          additional_charge?: number;
          tax_percent?: number | null;
          final_price_override?: number | null;
          price_visibility?: string;
          sku?: string | null;
          description?: string | null;
          collection?: string | null;
          video_url?: string | null;
          publication_status?: string;
          availability?: string;
          stock_quantity?: number | null;
          featured?: boolean;
          new_arrival?: boolean;
          created_at?: string;
          id?: string;
          image_url: string;
          making_charge?: number;
          metal?: string;
          name: string;
          section?: string;
          sort_order?: number;
          weight_g?: number;
        };
        Update: {
          additional_charge?: number;
          tax_percent?: number | null;
          final_price_override?: number | null;
          price_visibility?: string;
          sku?: string | null;
          description?: string | null;
          collection?: string | null;
          video_url?: string | null;
          publication_status?: string;
          availability?: string;
          stock_quantity?: number | null;
          featured?: boolean;
          new_arrival?: boolean;
          created_at?: string;
          id?: string;
          image_url?: string;
          making_charge?: number;
          metal?: string;
          name?: string;
          section?: string;
          sort_order?: number;
          weight_g?: number;
        };
        Relationships: [];
      };
      silver_inquiries: {
        Row: {
          request_type: string;
          status: string;
          product_id: string | null;
          internal_notes: string | null;
          city: string | null;
          created_at: string;
          email: string | null;
          id: string;
          message: string | null;
          name: string;
          phone: string;
          preferred_date: string | null;
          preferred_time: string | null;
        };
        Insert: {
          request_type?: string;
          status?: string;
          product_id?: string | null;
          internal_notes?: string | null;
          city?: string | null;
          created_at?: string;
          email?: string | null;
          id?: string;
          message?: string | null;
          name: string;
          phone: string;
          preferred_date: string | null;
          preferred_time: string | null;
        };
        Update: {
          request_type?: string;
          status?: string;
          product_id?: string | null;
          internal_notes?: string | null;
          city?: string | null;
          created_at?: string;
          email?: string | null;
          id?: string;
          message?: string | null;
          name?: string;
          phone?: string;
          preferred_date?: string | null;
          preferred_time?: string | null;
        };
        Relationships: [];
      };
      storefront_content: {
        Row: {
          content_key: string;
          title: string;
          body: string;
          media_url: string | null;
          updated_at: string;
        };
        Insert: {
          content_key: string;
          title: string;
          body?: string;
          media_url?: string | null;
          updated_at?: string;
        };
        Update: { title?: string; body?: string; media_url?: string | null; updated_at?: string };
        Relationships: [];
      };
      store_product_audit: {
        Row: {
          id: string;
          product_id: string;
          changed_at: string;
          changed_by: string | null;
          action: string;
          changed_fields: string[];
        };
        Insert: never;
        Update: never;
        Relationships: [];
      };
      store_rate_history: {
        Row: { id: string; changed_at: string; changed_by: string | null; rates: Json };
        Insert: never;
        Update: never;
        Relationships: [];
      };
      user_roles: {
        Row: {
          id: string;
          role: Database["public"]["Enums"]["app_role"];
          user_id: string;
        };
        Insert: {
          id?: string;
          role: Database["public"]["Enums"]["app_role"];
          user_id: string;
        };
        Update: {
          id?: string;
          role?: Database["public"]["Enums"]["app_role"];
          user_id?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      admin_store_rates: {
        Args: never;
        Returns: Database["public"]["Tables"]["metal_rates"]["Row"][];
      };
      product_inventory: {
        Args: never;
        Returns: {
          product_id: string;
          stock: number | null;
          making: number;
          additional: number;
          tax: number | null;
          override_price: number | null;
          visibility: string;
        }[];
      };
      storefront_estimates: {
        Args: { item_ids: string[] };
        Returns: {
          product_id: string;
          estimate: number | null;
          visibility: string;
          pre_tax: boolean;
          breakdown: Json;
        }[];
      };
      submit_store_enquiry: {
        Args: {
          kind: string;
          customer_name: string;
          customer_phone: string;
          customer_email: string | null;
          customer_message: string | null;
          visit_date: string | null;
          visit_time: string | null;
          item_id: string | null;
        };
        Returns: undefined;
      };
      customer_activity: { Args: { page_number: number }; Returns: Json };
      is_verified_customer: { Args: never; Returns: boolean };
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"];
          _user_id: string;
        };
        Returns: boolean;
      };
    };
    Enums: {
      app_role: "admin" | "user";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema["CompositeTypes"] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "user"],
    },
  },
} as const;
