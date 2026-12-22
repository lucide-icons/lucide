import type { NextConfig } from 'next';

export default {
  // The server test runs `next dev`, which would otherwise write an AGENTS.md for coding agents.
  agentRules: false,
} satisfies NextConfig;
