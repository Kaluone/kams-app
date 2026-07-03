export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          full_name: string
          email: string
          role: 'admin' | 'officer' | 'viewer'
          department: string | null
          phone: string | null
          avatar_url: string | null
          created_at: string
          updated_at: string
        }
        Insert: Partial<Omit<Database['public']['Tables']['profiles']['Row'], 'id'>> & {
          id: string
        }
        Update: Partial<Database['public']['Tables']['profiles']['Row']>
        Relationships: []
      }
      correspondence: {
        Row: {
          id: string
          ref_no: string
          type: 'incoming' | 'outgoing'
          sender_name: string | null
          sender_org: string | null
          recipient_name: string | null
          recipient_org: string | null
          subject: string
          date_received: string | null
          date_sent: string | null
          status: 'pending' | 'in_progress' | 'completed' | 'archived'
          assigned_to: string | null
          document_url: string | null
          notes: string | null
          created_by: string
          created_at: string
          updated_at: string
        }
        Insert: Partial<
          Omit<Database['public']['Tables']['correspondence']['Row'], 'id' | 'created_at' | 'updated_at'>
        > & {
          ref_no: string
          type: 'incoming' | 'outgoing'
          subject: string
          created_by: string
        }
        Update: Partial<Database['public']['Tables']['correspondence']['Row']>
        Relationships: []
      }
      visitors: {
        Row: {
          id: string
          full_name: string
          organization: string | null
          phone: string
          id_number: string | null
          visit_purpose: string
          host_user_id: string | null
          host_name: string | null
          check_in_at: string
          check_out_at: string | null
          notes: string | null
          registered_by: string
          created_at: string
        }
        Insert: Partial<Omit<Database['public']['Tables']['visitors']['Row'], 'id' | 'created_at'>> & {
          full_name: string
          phone: string
          visit_purpose: string
          registered_by: string
        }
        Update: Partial<Database['public']['Tables']['visitors']['Row']>
        Relationships: []
      }
      meetings: {
        Row: {
          id: string
          title: string
          date: string
          start_time: string
          end_time: string | null
          venue: string
          organizer_id: string
          agenda: string | null
          status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled'
          minutes: string | null
          created_by: string
          created_at: string
          updated_at: string
        }
        Insert: Partial<
          Omit<Database['public']['Tables']['meetings']['Row'], 'id' | 'created_at' | 'updated_at'>
        > & {
          title: string
          date: string
          start_time: string
          venue: string
          organizer_id: string
          created_by: string
        }
        Update: Partial<Database['public']['Tables']['meetings']['Row']>
        Relationships: []
      }
      meeting_participants: {
        Row: {
          id: string
          meeting_id: string
          user_id: string | null
          name_if_external: string | null
          created_at: string
        }
        Insert: Partial<Omit<Database['public']['Tables']['meeting_participants']['Row'], 'id' | 'created_at'>> & {
          meeting_id: string
        }
        Update: Partial<Database['public']['Tables']['meeting_participants']['Row']>
        Relationships: []
      }
      meeting_action_items: {
        Row: {
          id: string
          meeting_id: string
          description: string
          assigned_to: string | null
          assigned_to_name: string | null
          due_date: string | null
          status: 'pending' | 'in_progress' | 'completed'
          created_at: string
          updated_at: string
        }
        Insert: Partial<
          Omit<Database['public']['Tables']['meeting_action_items']['Row'], 'id' | 'created_at' | 'updated_at'>
        > & {
          meeting_id: string
          description: string
        }
        Update: Partial<Database['public']['Tables']['meeting_action_items']['Row']>
        Relationships: []
      }
      assets: {
        Row: {
          id: string
          name: string
          category: 'computer' | 'printer' | 'furniture' | 'ac' | 'phone' | 'other'
          serial_no: string | null
          purchase_date: string | null
          purchase_cost: number | null
          condition: 'working' | 'needs_repair' | 'broken' | 'disposed'
          assigned_to: string | null
          location: string | null
          image_url: string | null
          notes: string | null
          created_by: string
          created_at: string
          updated_at: string
        }
        Insert: Partial<Omit<Database['public']['Tables']['assets']['Row'], 'id' | 'created_at' | 'updated_at'>> & {
          name: string
          category: 'computer' | 'printer' | 'furniture' | 'ac' | 'phone' | 'other'
          created_by: string
        }
        Update: Partial<Database['public']['Tables']['assets']['Row']>
        Relationships: []
      }
      asset_maintenance: {
        Row: {
          id: string
          asset_id: string
          description: string
          maintenance_date: string
          cost: number | null
          done_by: string | null
          created_by: string
          created_at: string
        }
        Insert: Partial<Omit<Database['public']['Tables']['asset_maintenance']['Row'], 'id' | 'created_at'>> & {
          asset_id: string
          description: string
          maintenance_date: string
          created_by: string
        }
        Update: Partial<Database['public']['Tables']['asset_maintenance']['Row']>
        Relationships: []
      }
      stationery_items: {
        Row: {
          id: string
          name: string
          category: 'paper' | 'pens' | 'toner' | 'files' | 'notebooks' | 'other'
          unit: string
          current_stock: number
          min_threshold: number
          barcode: string | null
          notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: Partial<
          Omit<Database['public']['Tables']['stationery_items']['Row'], 'id' | 'created_at' | 'updated_at'>
        > & {
          name: string
          category: 'paper' | 'pens' | 'toner' | 'files' | 'notebooks' | 'other'
        }
        Update: Partial<Database['public']['Tables']['stationery_items']['Row']>
        Relationships: []
      }
      stationery_movements: {
        Row: {
          id: string
          item_id: string
          type: 'in' | 'out'
          quantity: number
          reason: string | null
          department: string | null
          requested_by: string | null
          notes: string | null
          created_at: string
        }
        Insert: Partial<Omit<Database['public']['Tables']['stationery_movements']['Row'], 'id' | 'created_at'>> & {
          item_id: string
          type: 'in' | 'out'
          quantity: number
        }
        Update: Partial<Database['public']['Tables']['stationery_movements']['Row']>
        Relationships: []
      }
      requests: {
        Row: {
          id: string
          type: 'stationery' | 'maintenance' | 'meeting_room' | 'vehicle' | 'other'
          title: string
          description: string
          priority: 'low' | 'normal' | 'urgent'
          status: 'pending' | 'approved' | 'rejected' | 'closed'
          requested_by: string
          reviewed_by: string | null
          review_notes: string | null
          reviewed_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: Partial<Omit<Database['public']['Tables']['requests']['Row'], 'id' | 'created_at' | 'updated_at'>> & {
          type: 'stationery' | 'maintenance' | 'meeting_room' | 'vehicle' | 'other'
          title: string
          description: string
          requested_by: string
        }
        Update: Partial<Database['public']['Tables']['requests']['Row']>
        Relationships: []
      }
      documents: {
        Row: {
          id: string
          name: string
          category: 'contract' | 'memo' | 'circular' | 'government_letter' | 'project' | 'admin' | 'other'
          tags: string[]
          file_url: string
          file_type: string
          file_size: number | null
          visibility: 'all' | 'admin_only'
          uploaded_by: string
          notes: string | null
          created_at: string
        }
        Insert: Partial<Omit<Database['public']['Tables']['documents']['Row'], 'id' | 'created_at'>> & {
          name: string
          category: 'contract' | 'memo' | 'circular' | 'government_letter' | 'project' | 'admin' | 'other'
          file_url: string
          file_type: string
          uploaded_by: string
        }
        Update: Partial<Database['public']['Tables']['documents']['Row']>
        Relationships: []
      }
      document_access_log: {
        Row: {
          id: string
          document_id: string
          accessed_by: string
          action: 'view' | 'download'
          created_at: string
        }
        Insert: Partial<Omit<Database['public']['Tables']['document_access_log']['Row'], 'id' | 'created_at'>> & {
          document_id: string
          accessed_by: string
          action: 'view' | 'download'
        }
        Update: Partial<Database['public']['Tables']['document_access_log']['Row']>
        Relationships: []
      }
      audit_logs: {
        Row: {
          id: string
          event_type: string
          table_name: string | null
          record_id: string | null
          user_id: string | null
          description: string | null
          old_data: Json | null
          new_data: Json | null
          ip_address: string | null
          created_at: string
        }
        Insert: Partial<Omit<Database['public']['Tables']['audit_logs']['Row'], 'id' | 'created_at'>> & {
          event_type: string
        }
        Update: Partial<Database['public']['Tables']['audit_logs']['Row']>
        Relationships: []
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: Record<string, never>
  }
}

export type Tables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Row']
export type TablesInsert<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Insert']
export type TablesUpdate<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Update']
