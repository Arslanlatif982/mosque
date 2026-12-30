"use client";
import { useState } from "react";
import { appeal } from "@/content/site";

/** Picks an amount on the home page and carries it to the donation page. Works without JavaScript. */
export function QuickGive() {
  const [amount, setAmount] = useState(appeal.defaultAmount);
  return (
    <form action="/donate" className="quick-give">
      <fieldset className="choices">
        <legend>Choose an amount</legend>
        {appeal.amounts.map((a) => (
          <label key={a}>
            <input type="radio" name="amount" value={a} checked={a === amount} onChange={() => setAmount(a)} />
            <span>£{a}</span>
          </label>
        ))}
      </fieldset>
      <button className="button gold">Donate £{amount}</button>
      <a href="/donate?amount=other">Give another amount</a>
    </form>
  );
}
