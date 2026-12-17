insert into public.users (id, name, email) values
 ('11111111-1111-4111-8111-111111111111', 'Alice', 'alice@example.com'),
 ('22222222-2222-4222-8222-222222222222', 'Bob', 'bob@example.com'),
 ('33333333-3333-4333-8333-333333333333', 'Charlie', 'charlie@example.com')
on conflict (email) do update set name = excluded.name;
