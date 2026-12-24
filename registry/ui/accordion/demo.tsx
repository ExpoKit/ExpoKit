import React from 'react';

import { Accordion, AccordionItem } from '@/components/ui/accordion';

export function Default() {
  return (
    <Accordion defaultValue={['shipping']}>
      <AccordionItem value="shipping" title="How long does shipping take?">
        Orders leave our warehouse within 24 hours. Standard delivery takes 3–5 business days; express arrives the next day in most cities.
      </AccordionItem>
      <AccordionItem value="returns" title="Can I return an item?">
        Yes — you have 30 days to send anything back for a full refund. Return labels are free and printable from your order page.
      </AccordionItem>
      <AccordionItem value="warranty" title="Is there a warranty?">
        Every product comes with a two-year warranty covering manufacturing defects.
      </AccordionItem>
    </Accordion>
  );
}

export function Bordered() {
  return (
    <Accordion variant="bordered" type="multiple" defaultValue={['account']}>
      <AccordionItem value="account" title="Account" subtitle="Email, password, two-factor">
        Change your sign-in email, rotate your password and manage the devices that can approve logins.
      </AccordionItem>
      <AccordionItem value="billing" title="Billing" subtitle="Plan, invoices, payment method">
        You are on the Pro plan, renewing on 14 November. Invoices are emailed to finance@northwind.io.
      </AccordionItem>
      <AccordionItem value="danger" title="Delete workspace" subtitle="Owners only" disabled>
        This can't be undone.
      </AccordionItem>
    </Accordion>
  );
}

/** The open row breaks out of the list, and its neighbours round off around it. */
export function Split() {
  return (
    <Accordion variant="split" defaultValue={['transit']}>
      <AccordionItem value="transit" title="In transit" subtitle="Today, 9:45">
        Left the Leipzig hub and is on the way to your local depot. Arrives by 6 PM.
      </AccordionItem>
      <AccordionItem value="shipped" title="Shipped" subtitle="2 April, 15:00">
        Handed to the carrier. One parcel, 1.2 kg.
      </AccordionItem>
      <AccordionItem value="packed" title="Packed" subtitle="1 April, 12:30">
        Double-boxed with paper padding at the warehouse.
      </AccordionItem>
      <AccordionItem value="ordered" title="Ordered" subtitle="31 March, 10:15">
        Paid with Visa ending 4242. The receipt is in your email.
      </AccordionItem>
    </Accordion>
  );
}
