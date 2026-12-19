"use client";

import { useQuery } from "@tanstack/react-query";
import type { Address } from "viem";
import { publicClient } from "@/lib/clients";
import { ADDRESSES, evaluatorAbi, pointsTokenAbi } from "@/lib/contracts";

/** Progression lue dans l'Evaluator : [0] = submitExercise, [1..3] = ex1..ex3, + solde de points. */
export function useProgress(address?: Address) {
  return useQuery({
    queryKey: ["progress", address],
    enabled: address !== undefined,
    queryFn: async () => {
      const student = address as Address;
      const [flags, points] = await Promise.all([
        Promise.all(
          [0n, 1n, 2n, 3n].map((i) =>
            publicClient.readContract({
              address: ADDRESSES.evaluator,
              abi: evaluatorAbi,
              functionName: "exerciseProgression",
              args: [student, i],
            }),
          ),
        ),
        publicClient.readContract({
          address: ADDRESSES.pointsToken,
          abi: pointsTokenAbi,
          functionName: "balanceOf",
          args: [student],
        }),
      ]);
      return { submitted: flags[0], exercises: flags, points };
    },
  });
}
