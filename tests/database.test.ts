import test from "node:test";
import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";

const owner = "11111111-1111-4111-a111-111111111111";
const stranger = "22222222-2222-4222-a222-222222222222";
const consultant = "33333333-3333-4333-a333-333333333333";
const finance = "44444444-4444-4444-a444-444444444444";
const wrongDivision = "55555555-5555-4555-a555-555555555555";
test("migrations protect requests, private documents, vehicle publication and billing", async () => {
  const db = new PGlite();
  try {
    await db.exec(`
  create role anon; create role authenticated; create role service_role bypassrls;
  create schema auth; create schema storage;
  create table auth.users(id uuid primary key,email text not null,email_confirmed_at timestamptz);
  create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
  create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
  grant usage on schema auth to anon,authenticated,service_role;
  alter default privileges in schema public grant all on tables to service_role;
  insert into auth.users values
   ('${owner}','owner@example.com',now()),('${stranger}','stranger@example.com',now()),
   ('${consultant}','consultant@example.com',now()),('${finance}','finance@example.com',now()),('${wrongDivision}','other@example.com',now());
  `);
    for (const name of (await readdir("supabase/migrations")).sort())
      await db.exec(await readFile("supabase/migrations/" + name, "utf8"));
    await db.exec(
      "insert into public.settings(key, value) values ('instagram', 'https://www.instagram.com/smartdealsglobal55/')",
    );
    await db.exec(
      `insert into public.staff values ('${consultant}','logistics_officer'),('${finance}','finance_officer'),('${wrongDivision}','travel_consultant');`,
    );
    async function become(role: string, user = "") {
      await db.exec("reset role");
      await db.query("select set_config('request.jwt.claim.sub',$1,false)", [
        user,
      ]);
      await db.exec("set role " + role);
    }
    await become("service_role");
    const payload = {
      userId: null,
      division: "logistics",
      fullName: "Owner",
      email: "owner@example.com",
      phone: "000000",
      country: "Test",
      method: "Email",
      details: {},
      notes: "",
    };
    const submit = () =>
      db.query<{ id: string; reference: string }>(
        "select * from public.submit_enquiry($1,$2)",
        [JSON.stringify(payload), "test"],
      );
    const [request] = (await submit()).rows;
    assert.match(request.reference, /^SDG-[A-F0-9]{24}$/);
    for (let i = 0; i < 4; i++) assert.equal((await submit()).rows.length, 1);
    assert.equal((await submit()).rows.length, 0);
    await become("authenticated", stranger);
    assert.equal(
      (
        await db.query<{ ok: boolean }>(
          "select public.claim_enquiry($1) as ok",
          [request.reference],
        )
      ).rows[0].ok,
      false,
    );
    assert.equal(
      (await db.query("select id from public.enquiries")).rows.length,
      0,
    );
    await become("authenticated", owner);
    assert.equal(
      (
        await db.query<{ ok: boolean }>(
          "select public.claim_enquiry($1) as ok",
          [request.reference],
        )
      ).rows[0].ok,
      true,
    );
    assert.equal(
      (await db.query("select id from public.enquiries")).rows.length,
      1,
    );
    assert.equal(
      (await db.query("select stage from public.updates")).rows.length,
      1,
    );
    await assert.rejects(
      db.query(
        "insert into public.updates(enquiry_id,stage) values($1,'In Transit')",
        [request.id],
      ),
    );
    await become("authenticated", wrongDivision);
    assert.equal(
      (await db.query("select id from public.enquiries")).rows.length,
      0,
    );
    await become("authenticated", consultant);
    await db.query(
      "insert into public.updates(enquiry_id,stage) values($1,'In Transit')",
      [request.id],
    );
    assert.equal(
      (
        await db.query<{ stage: string }>(
          "select stage from public.operations_enquiries where id=$1",
          [request.id],
        )
      ).rows[0].stage,
      "In Transit",
    );
    const offered = await db.query<{ ok: boolean }>(
      "select public.offer_consultation($1,now()+interval '3 days') as ok",
      [request.id],
    );
    assert.equal(offered.rows[0].ok, true);
    const slot = (
      await db.query<{ id: string }>("select id from public.consultations")
    ).rows[0].id;
    const confirm = () =>
      db.query<{ ok: boolean }>(
        "select public.respond_consultation($1,'confirm') as ok",
        [slot],
      );
    await become("authenticated", stranger);
    assert.equal((await confirm()).rows[0].ok, false);
    await become("authenticated", owner);
    assert.equal((await confirm()).rows[0].ok, true);
    assert.equal((await confirm()).rows[0].ok, false);
    await become("service_role");
    await db.query(
      "insert into public.documents(enquiry_id,path,filename,mime,uploader,state) values($1,'private/test','test.pdf','application/pdf',$2,'clean')",
      [request.id, owner],
    );
    await db.query(
      "insert into public.vehicles(make,model,year,mileage,fuel,transmission,condition,origin,price,availability,published) values('Test','Draft',2025,1000,'Petrol','Manual','Used','Test',5000,'Available',false),('Test','Approved',2025,1000,'Petrol','Manual','Used','Test',6000,'Available',true)",
    );
    await become("anon");
    assert.deepEqual(
      (await db.query("select model from public.vehicles")).rows,
      [{ model: "Approved" }],
    );
    await assert.rejects(db.query("select id from public.documents"));
    await become("authenticated", stranger);
    assert.equal(
      (await db.query("select id from public.documents")).rows.length,
      0,
    );
    await become("authenticated", owner);
    assert.equal(
      (await db.query("select id from public.documents")).rows.length,
      1,
    );
    await become("authenticated", finance);
    const create = async (kind: string) =>
      (
        await db.query<{ id: string }>(
          'insert into public.billing(enquiry_id,kind,lines,total_cents) values($1,$2,\'[{"description":"Test","cents":10000}]\',10000) returning id',
          [request.id, kind],
        )
      ).rows[0].id;
    const quote = await create("quotation"),
      invoice = await create("invoice");
    await db.query("select public.issue_billing($1)", [quote]);
    await db.query("select public.issue_billing($1)", [invoice]);
    const payment = async (amount: number, ref: string) =>
      (
        await db.query<{ ok: boolean }>(
          "select public.record_payment($1,$2,$3) as ok",
          [invoice, amount, ref],
        )
      ).rows[0].ok;
    assert.equal(await payment(4000, "deposit"), true);
    assert.equal(await payment(4000, "deposit"), false);
    assert.equal(await payment(7000, "overpayment"), false);
    assert.equal(await payment(6000, "balance"), true);
    assert.equal(
      (
        await db.query<{ status: string }>(
          "select status from public.billing where id=$1",
          [invoice],
        )
      ).rows[0].status,
      "paid",
    );
    await become("authenticated", stranger);
    assert.equal(
      (
        await db.query<{ ok: boolean }>(
          "select public.decide_quote($1,'accepted') as ok",
          [quote],
        )
      ).rows[0].ok,
      false,
    );
    await become("authenticated", owner);
    assert.equal(
      (
        await db.query<{ ok: boolean }>(
          "select public.decide_quote($1,'accepted') as ok",
          [quote],
        )
      ).rows[0].ok,
      true,
    );
    assert.equal(
      (
        await db.query<{ ok: boolean }>(
          "select public.decide_quote($1,'declined') as ok",
          [quote],
        )
      ).rows[0].ok,
      false,
    );
    assert.equal(
      (await db.query("select id from public.payments")).rows.length,
      2,
    );
  } finally {
    await db.close();
  }
});
