-- مخطط قاعدة بيانات أولي فقط. لا تشغّله على بيانات حقيقية قبل مراجعة الصلاحيات.
create table if not exists public.couples (
 id uuid primary key default gen_random_uuid(), husband_name text, file_number text,
 wife_name text, request_status text default 'قيد الانتظار', internal_notes text,
 published boolean not null default false, created_at timestamptz default now()
);
create table if not exists public.weekly_recipients (
 id uuid primary key default gen_random_uuid(), weekday text not null, recipient_date date,
 recipient_time time, recipient_name text not null, published boolean not null default false,
 created_at timestamptz default now()
);
create table if not exists public.booking_slots (
 id uuid primary key default gen_random_uuid(), booking_date date not null,
 start_time time not null, end_time time not null, active boolean not null default false,
 created_at timestamptz default now()
);
alter table public.couples enable row level security;
alter table public.weekly_recipients enable row level security;
alter table public.booking_slots enable row level security;
-- لا توجد سياسات وصول عامة عمداً؛ يلزم إعداد مصادقة وأدوار إدارة ومستلمين قبل الاستخدام.
