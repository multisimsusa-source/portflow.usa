
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "graphql_public": {
          Tables: {
            [_ in never]: never
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "graphql":
{ Args: { "extensions"?: Json,"operationName"?: string,"query"?: string,"variables"?: Json }; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        },"public": {
          Tables: {
            "access_requests": {
                  Row: {
                    "business_name": string,"carriers": string,"created_at": string,"dealer_id": string | null,"decided_at": string | null,"decided_by": string | null,"email": string,"id": string,"message": string,"name": string,"phone": string,"status": Database["public"]['Enums']["request_status"]
                  }
                  ComputedFields: never
                  Insert: {
                    "business_name": string,"carriers"?: string,"created_at"?: string,"dealer_id"?: string | null,"decided_at"?: string | null,"decided_by"?: string | null,"email": string,"id"?: string,"message"?: string,"name": string,"phone": string,"status"?: Database["public"]['Enums']["request_status"]
                  }
                  Update: {
                    "business_name"?: string,"carriers"?: string,"created_at"?: string,"dealer_id"?: string | null,"decided_at"?: string | null,"decided_by"?: string | null,"email"?: string,"id"?: string,"message"?: string,"name"?: string,"phone"?: string,"status"?: Database["public"]['Enums']["request_status"]
                  }
                  Relationships: [
                    {
      foreignKeyName: "access_requests_dealer_id_fkey"
      columns: ["dealer_id"]
isOneToOne: false
      referencedRelation: "dealers"
      referencedColumns: ["profile_id"]
    },{
      foreignKeyName: "access_requests_decided_by_fkey"
      columns: ["decided_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"carriers": {
                  Row: {
                    "active": boolean,"created_at": string,"default_price_cents": number,"delivery_time": string,"display_price_cents": number,"fulfilment": Database["public"]['Enums']["fulfilment_mode"],"id": string,"line_type": string,"logo_path": string | null,"name": string,"pin_max_length": number,"pin_min_length": number,"slug": string,"sort": number,"updated_at": string,"validity_days": number
                  }
                  ComputedFields: never
                  Insert: {
                    "active"?: boolean,"created_at"?: string,"default_price_cents": number,"delivery_time"?: string,"display_price_cents": number,"fulfilment"?: Database["public"]['Enums']["fulfilment_mode"],"id"?: string,"line_type"?: string,"logo_path"?: string | null,"name": string,"pin_max_length"?: number,"pin_min_length"?: number,"slug": string,"sort"?: number,"updated_at"?: string,"validity_days": number
                  }
                  Update: {
                    "active"?: boolean,"created_at"?: string,"default_price_cents"?: number,"delivery_time"?: string,"display_price_cents"?: number,"fulfilment"?: Database["public"]['Enums']["fulfilment_mode"],"id"?: string,"line_type"?: string,"logo_path"?: string | null,"name"?: string,"pin_max_length"?: number,"pin_min_length"?: number,"slug"?: string,"sort"?: number,"updated_at"?: string,"validity_days"?: number
                  }
                  Relationships: [
                    
                  ]
                },"contact_messages": {
                  Row: {
                    "business_name": string,"carriers": string,"created_at": string,"email": string,"id": string,"message": string,"name": string,"phone": string,"quantity": string
                  }
                  ComputedFields: never
                  Insert: {
                    "business_name"?: string,"carriers"?: string,"created_at"?: string,"email": string,"id"?: string,"message": string,"name": string,"phone"?: string,"quantity"?: string
                  }
                  Update: {
                    "business_name"?: string,"carriers"?: string,"created_at"?: string,"email"?: string,"id"?: string,"message"?: string,"name"?: string,"phone"?: string,"quantity"?: string
                  }
                  Relationships: [
                    
                  ]
                },"dealer_prices": {
                  Row: {
                    "carrier_id": string,"dealer_id": string,"price_cents": number,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "carrier_id": string,"dealer_id": string,"price_cents": number,"updated_at"?: string
                  }
                  Update: {
                    "carrier_id"?: string,"dealer_id"?: string,"price_cents"?: number,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "dealer_prices_carrier_id_fkey"
      columns: ["carrier_id"]
isOneToOne: false
      referencedRelation: "carriers"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "dealer_prices_carrier_id_fkey"
      columns: ["carrier_id"]
isOneToOne: false
      referencedRelation: "public_carriers"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "dealer_prices_dealer_id_fkey"
      columns: ["dealer_id"]
isOneToOne: false
      referencedRelation: "dealers"
      referencedColumns: ["profile_id"]
    }
                  ]
                },"dealers": {
                  Row: {
                    "business_name": string,"created_at": string,"note": string,"phone": string,"profile_id": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "business_name": string,"created_at"?: string,"note"?: string,"phone"?: string,"profile_id": string,"updated_at"?: string
                  }
                  Update: {
                    "business_name"?: string,"created_at"?: string,"note"?: string,"phone"?: string,"profile_id"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "dealers_profile_id_fkey"
      columns: ["profile_id"]
isOneToOne: true
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"order_lines": {
                  Row: {
                    "account_number": string | null,"dealer_id": string,"delivered_at": string | null,"filled_by": string | null,"id": number,"order_id": string,"phone": string | null,"pin": string | null,"position": number,"refund_reason": string | null,"refunded_at": string | null,"status": Database["public"]['Enums']["line_status"],"valid_until": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "account_number"?: string | null,"dealer_id": string,"delivered_at"?: string | null,"filled_by"?: string | null,"id"?: never,"order_id": string,"phone"?: string | null,"pin"?: string | null,"position": number,"refund_reason"?: string | null,"refunded_at"?: string | null,"status"?: Database["public"]['Enums']["line_status"],"valid_until"?: string | null
                  }
                  Update: {
                    "account_number"?: string | null,"dealer_id"?: string,"delivered_at"?: string | null,"filled_by"?: string | null,"id"?: never,"order_id"?: string,"phone"?: string | null,"pin"?: string | null,"position"?: number,"refund_reason"?: string | null,"refunded_at"?: string | null,"status"?: Database["public"]['Enums']["line_status"],"valid_until"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "order_lines_dealer_id_fkey"
      columns: ["dealer_id"]
isOneToOne: false
      referencedRelation: "dealers"
      referencedColumns: ["profile_id"]
    },{
      foreignKeyName: "order_lines_filled_by_fkey"
      columns: ["filled_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "order_lines_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "orders"
      referencedColumns: ["id"]
    }
                  ]
                },"orders": {
                  Row: {
                    "area_code": string,"carrier_id": string,"carrier_name": string,"completed_at": string | null,"created_at": string,"dealer_id": string,"dealer_name": string,"delivered_count": number,"fulfilment": Database["public"]['Enums']["fulfilment_mode"],"id": string,"number": number,"quantity": number,"queued_at": string | null,"refunded_count": number,"request_id": string | null,"status": Database["public"]['Enums']["order_status"],"supplier_deadline_at": string | null,"total_cents": number,"unit_price_cents": number,"validity_days": number,"zip": string
                  }
                  ComputedFields: never
                  Insert: {
                    "area_code": string,"carrier_id": string,"carrier_name": string,"completed_at"?: string | null,"created_at"?: string,"dealer_id": string,"dealer_name": string,"delivered_count"?: number,"fulfilment": Database["public"]['Enums']["fulfilment_mode"],"id"?: string,"number"?: number,"quantity": number,"queued_at"?: string | null,"refunded_count"?: number,"request_id"?: string | null,"status"?: Database["public"]['Enums']["order_status"],"supplier_deadline_at"?: string | null,"total_cents": number,"unit_price_cents": number,"validity_days": number,"zip": string
                  }
                  Update: {
                    "area_code"?: string,"carrier_id"?: string,"carrier_name"?: string,"completed_at"?: string | null,"created_at"?: string,"dealer_id"?: string,"dealer_name"?: string,"delivered_count"?: number,"fulfilment"?: Database["public"]['Enums']["fulfilment_mode"],"id"?: string,"number"?: number,"quantity"?: number,"queued_at"?: string | null,"refunded_count"?: number,"request_id"?: string | null,"status"?: Database["public"]['Enums']["order_status"],"supplier_deadline_at"?: string | null,"total_cents"?: number,"unit_price_cents"?: number,"validity_days"?: number,"zip"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "orders_carrier_id_fkey"
      columns: ["carrier_id"]
isOneToOne: false
      referencedRelation: "carriers"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "orders_carrier_id_fkey"
      columns: ["carrier_id"]
isOneToOne: false
      referencedRelation: "public_carriers"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "orders_dealer_id_fkey"
      columns: ["dealer_id"]
isOneToOne: false
      referencedRelation: "dealers"
      referencedColumns: ["profile_id"]
    }
                  ]
                },"profiles": {
                  Row: {
                    "active": boolean,"created_at": string,"email": string,"full_name": string,"id": string,"role": Database["public"]['Enums']["user_role"],"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "active"?: boolean,"created_at"?: string,"email": string,"full_name": string,"id": string,"role": Database["public"]['Enums']["user_role"],"updated_at"?: string
                  }
                  Update: {
                    "active"?: boolean,"created_at"?: string,"email"?: string,"full_name"?: string,"id"?: string,"role"?: Database["public"]['Enums']["user_role"],"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"rate_limits": {
                  Row: {
                    "hits": number,"key": string,"window_start": string
                  }
                  ComputedFields: never
                  Insert: {
                    "hits": number,"key": string,"window_start": string
                  }
                  Update: {
                    "hits"?: number,"key"?: string,"window_start"?: string
                  }
                  Relationships: [
                    
                  ]
                },"refunded_line_credentials": {
                  Row: {
                    "account_number": string,"line_id": number,"order_id": string,"pin": string,"refunded_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "account_number": string,"line_id": number,"order_id": string,"pin": string,"refunded_at"?: string
                  }
                  Update: {
                    "account_number"?: string,"line_id"?: number,"order_id"?: string,"pin"?: string,"refunded_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "refunded_line_credentials_line_id_fkey"
      columns: ["line_id"]
isOneToOne: true
      referencedRelation: "order_lines"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "refunded_line_credentials_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "orders"
      referencedColumns: ["id"]
    }
                  ]
                },"settings": {
                  Row: {
                    "contact_email": string,"id": boolean,"max_order_quantity": number,"supplier_timeout_minutes": number,"updated_at": string,"whatsapp_number": string
                  }
                  ComputedFields: never
                  Insert: {
                    "contact_email"?: string,"id"?: boolean,"max_order_quantity"?: number,"supplier_timeout_minutes"?: number,"updated_at"?: string,"whatsapp_number"?: string
                  }
                  Update: {
                    "contact_email"?: string,"id"?: boolean,"max_order_quantity"?: number,"supplier_timeout_minutes"?: number,"updated_at"?: string,"whatsapp_number"?: string
                  }
                  Relationships: [
                    
                  ]
                },"wallet_ledger": {
                  Row: {
                    "amount_cents": number,"created_at": string,"created_by": string | null,"dealer_id": string,"id": number,"kind": Database["public"]['Enums']["ledger_kind"],"note": string | null,"order_id": string | null,"reference": string | null,"request_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "amount_cents": number,"created_at"?: string,"created_by"?: string | null,"dealer_id": string,"id"?: never,"kind": Database["public"]['Enums']["ledger_kind"],"note"?: string | null,"order_id"?: string | null,"reference"?: string | null,"request_id"?: string | null
                  }
                  Update: {
                    "amount_cents"?: number,"created_at"?: string,"created_by"?: string | null,"dealer_id"?: string,"id"?: never,"kind"?: Database["public"]['Enums']["ledger_kind"],"note"?: string | null,"order_id"?: string | null,"reference"?: string | null,"request_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "wallet_ledger_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "wallet_ledger_dealer_id_fkey"
      columns: ["dealer_id"]
isOneToOne: false
      referencedRelation: "dealers"
      referencedColumns: ["profile_id"]
    },{
      foreignKeyName: "wallet_ledger_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "orders"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Views: {
            "dealer_balances": {
                  Row: {
                    "balance_cents": number | null,"dealer_id": string
                  }
                  ComputedFields: never
                  Relationships: [
                    {
      foreignKeyName: "wallet_ledger_dealer_id_fkey"
      columns: ["dealer_id"]
isOneToOne: false
      referencedRelation: "dealers"
      referencedColumns: ["profile_id"]
    }
                  ]
                },"public_carriers": {
                  Row: {
                    "delivery_time": string,"display_price_cents": number,"id": string,"line_type": string,"logo_path": string | null,"name": string,"slug": string,"sort": number,"updated_at": string,"validity_days": number
                  }
                  ComputedFields: never
                  Insert: {
                           "delivery_time"?: string | null,"display_price_cents"?: number | null,"id"?: string | null,"line_type"?: string | null,"logo_path"?: string | null,"name"?: string | null,"slug"?: string | null,"sort"?: number | null,"updated_at"?: string | null,"validity_days"?: number | null
                         }
                        Update: {
                           "delivery_time"?: string | null,"display_price_cents"?: number | null,"id"?: string | null,"line_type"?: string | null,"logo_path"?: string | null,"name"?: string | null,"slug"?: string | null,"sort"?: number | null,"updated_at"?: string | null,"validity_days"?: number | null
                         }
                        Relationships: [
                    
                  ]
                },"public_settings": {
                  Row: {
                    "contact_email": string,"whatsapp_number": string
                  }
                  ComputedFields: never
                  Insert: {
                           "contact_email"?: string | null,"whatsapp_number"?: string | null
                         }
                        Update: {
                           "contact_email"?: string | null,"whatsapp_number"?: string | null
                         }
                        Relationships: [
                    
                  ]
                },"wallet_entries": {
                  Row: {
                    "amount_cents": number,"balance_after_cents": number | null,"created_at": string,"created_by": string | null,"dealer_id": string,"id": number,"kind": Database["public"]['Enums']["ledger_kind"],"note": string | null,"order_id": string | null,"reference": string | null
                  }
                  ComputedFields: never
                  Relationships: [
                    {
      foreignKeyName: "wallet_ledger_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "wallet_ledger_dealer_id_fkey"
      columns: ["dealer_id"]
isOneToOne: false
      referencedRelation: "dealers"
      referencedColumns: ["profile_id"]
    },{
      foreignKeyName: "wallet_ledger_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "orders"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Functions: {
            "add_funds":
{ Args: { "p_amount_cents": number,"p_dealer_id": string,"p_note"?: string,"p_reference": string,"p_request_id": string }; Returns: {
              "balance_cents": number,"repeated": boolean
            }[]
                           },
"admin_daily_orders":
{ Args: { "p_days"?: number }; Returns: {
              "day": string,"net_cents": number,"numbers": number,"orders": number
            }[]
                           },
"admin_totals":
{ Args: Record<PropertyKey, never>; Returns: {
              "held_cents": number,"numbers_month": number,"numbers_today": number,"orders_month": number,"orders_today": number,"sales_month_cents": number,"sales_today_cents": number
            }[]
                           },
"apply_refund":
{ Args: { "p_ids": (number)[],"p_order_id": string,"p_reason": string }; Returns: {
              "amount_cents": number,"refunded": number,"status": Database["public"]['Enums']["order_status"]
            }[]
                           },
"current_role_is":
{ Args: { "p_role": Database["public"]['Enums']["user_role"] }; Returns: boolean
                           },
"dealer_balance":
{ Args: { "p_dealer_id": string }; Returns: number
                           },
"dealer_carriers":
{ Args: { "p_dealer_id"?: string }; Returns: {
              "delivery_time": string,"id": string,"is_special_price": boolean,"line_type": string,"logo_path": string,"name": string,"price_cents": number,"slug": string,"sort": number,"validity_days": number
            }[]
                           },
"dealer_month":
{ Args: Record<PropertyKey, never>; Returns: {
              "charged_cents": number,"delivered": number,"refunded_cents": number
            }[]
                           },
"fill_lines":
{ Args: { "p_lines": Json,"p_order_id": string }; Returns: {
              "filled": number,"status": Database["public"]['Enums']["order_status"]
            }[]
                           },
"hit_rate_limit":
{ Args: { "p_key": string,"p_max": number,"p_window_seconds": number }; Returns: boolean
                           },
"is_admin":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"is_dealer":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"is_staff":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"lock_for_refund":
{ Args: { "p_order_id": string }; Returns: {
              "area_code": string,
"carrier_id": string,
"carrier_name": string,
"completed_at": string | null,
"created_at": string,
"dealer_id": string,
"dealer_name": string,
"delivered_count": number,
"fulfilment": Database["public"]['Enums']["fulfilment_mode"],
"id": string,
"number": number,
"quantity": number,
"queued_at": string | null,
"refunded_count": number,
"request_id": string | null,
"status": Database["public"]['Enums']["order_status"],
"supplier_deadline_at": string | null,
"total_cents": number,
"unit_price_cents": number,
"validity_days": number,
"zip": string
            }
                          SetofOptions: {
        from: "*"
        to: "orders"
        isOneToOne: true
        isSetofReturn: false
      } },
"move_to_queue":
{ Args: { "p_order_id": string }; Returns: boolean
                           },
"order_in_queue":
{ Args: { "p_order_id": string }; Returns: boolean
                           },
"order_quantity_ceiling":
{ Args: Record<PropertyKey, never>; Returns: number
                           },
"order_status_counts":
{ Args: { "p_carrier"?: string,"p_dealer"?: string,"p_dealer_name"?: string,"p_from"?: string,"p_number"?: number,"p_to"?: string }; Returns: {
              "orders": number,"status": Database["public"]['Enums']["order_status"]
            }[]
                           },
"ordered_carriers":
{ Args: Record<PropertyKey, never>; Returns: {
              "carrier_id": string,"carrier_name": string
            }[]
                           },
"place_order":
{ Args: { "p_area_code": string,"p_carrier_id": string,"p_expected_unit_cents"?: number,"p_quantity": number,"p_request_id": string,"p_zip": string }; Returns: {
              "fulfilment": Database["public"]['Enums']["fulfilment_mode"],"order_id": string,"order_number": number,"repeated": boolean
            }[]
                           },
"queue_overdue_orders":
{ Args: Record<PropertyKey, never>; Returns: string[]
                           },
"queued_order_ids":
{ Args: Record<PropertyKey, never>; Returns: (string)[]
                           },
"recompute_order":
{ Args: { "p_order_id": string }; Returns: Database["public"]['Enums']["order_status"]
                           },
"refund_lines":
{ Args: { "p_delivered_ids"?: (number)[],"p_order_id": string,"p_reason": string,"p_waiting_ids"?: (number)[] }; Returns: {
              "amount_cents": number,"refunded": number,"status": Database["public"]['Enums']["order_status"]
            }[]
                           },
"refund_waiting":
{ Args: { "p_count": number,"p_order_id": string,"p_reason": string }; Returns: {
              "amount_cents": number,"refunded": number,"status": Database["public"]['Enums']["order_status"]
            }[]
                           },
"remove_funds":
{ Args: { "p_amount_cents": number,"p_dealer_id": string,"p_reason": string,"p_reference"?: string,"p_request_id": string }; Returns: {
              "balance_cents": number,"repeated": boolean
            }[]
                           },
"staff_order":
{ Args: { "p_number": number }; Returns: {
              "area_code": string,"carrier_name": string,"created_at": string,"dealer_name": string,"delivered_count": number,"fulfilment": Database["public"]['Enums']["fulfilment_mode"],"id": string,"number": number,"pin_max_length": number,"pin_min_length": number,"quantity": number,"queued_at": string,"refunded_count": number,"status": Database["public"]['Enums']["order_status"],"zip": string
            }[]
                           },
"staff_queue":
{ Args: Record<PropertyKey, never>; Returns: {
              "area_code": string,"carrier_name": string,"created_at": string,"dealer_name": string,"delivered_count": number,"fulfilment": Database["public"]['Enums']["fulfilment_mode"],"id": string,"number": number,"quantity": number,"queued_at": string,"refunded_count": number,"zip": string
            }[]
                           }
          }
          Enums: {
            "fulfilment_mode": "automatic"|"manual","ledger_kind": "funds_added"|"funds_removed"|"order_payment"|"refund","line_status": "waiting"|"delivered"|"refunded","order_status": "processing"|"completed"|"partly_completed"|"refunded","request_status": "pending"|"approved"|"declined","user_role": "admin"|"agent"|"dealer"
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R
    }
    ? R
    : never
  : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "graphql_public": {
          Enums: {
            
          }
        },"public": {
          Enums: {
            "fulfilment_mode": ["automatic", "manual"],"ledger_kind": ["funds_added", "funds_removed", "order_payment", "refund"],"line_status": ["waiting", "delivered", "refunded"],"order_status": ["processing", "completed", "partly_completed", "refunded"],"request_status": ["pending", "approved", "declined"],"user_role": ["admin", "agent", "dealer"]
          }
        }
} as const
