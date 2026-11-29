import React from 'react';
import { Link } from '../lib/router';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="mx-auto max-w-[720px] px-5 py-24 text-center sm:px-8">
      <p className="font-mono text-[13px] text-[#71717D]">404</p>
      <h1 className="mt-2 font-display text-[32px] font-semibold tracking-[-0.025em] text-[#111115]">
        Page not found
      </h1>
      <p className="mt-3 text-[15px] text-[#52525E]">
        The route you requested does not exist on UNIQO.
      </p>
      <div className="mt-7 flex justify-center gap-3">
        <Link
          to="/"
          className="inline-flex min-h-[44px] items-center rounded-xl bg-[#111115] px-5 py-2.5 text-[14px] font-medium text-white hover:bg-[#27272F]"
        >
          Return Home
        </Link>
        <Link
          to="/limited"
          className="inline-flex min-h-[44px] items-center rounded-xl border border-[#111115]/[0.12] bg-white px-5 py-2.5 text-[14px] font-medium text-[#111115] hover:border-[#111115]"
        >
          Explore Profile Editions
        </Link>
      </div>
    </div>
  );
};

export default NotFoundPage;
