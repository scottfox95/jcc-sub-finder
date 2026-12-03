import { PLAYERS, SCHEDULE, getEliminatedTeams, type Player } from "./data";

export interface EligibleSub extends Player {
  ownGame: { time: string; opponent: string } | null;
  /** Team is already out of the playoffs (free that night, not on a bye). */
  eliminated: boolean;
}

export function findEligibleSubs(
  team: string,
  playerName: string,
  gameDate: string
): EligibleSub[] {
  const missingPlayer = PLAYERS.find(
    (p) => p.name === playerName && p.team === team
  );
  if (!missingPlayer) return [];
  const targetRanking = missingPlayer.ranking;

  const game = SCHEDULE.find(
    (g) =>
      g.date === gameDate && (g.team1 === team || g.team2 === team)
  );
  if (!game) return [];
  const gameTime = game.time;

  const conflictingTeams = new Set<string>();
  SCHEDULE.filter((g) => g.date === gameDate && g.time === gameTime).forEach(
    (g) => {
      conflictingTeams.add(g.team1);
      conflictingTeams.add(g.team2);
    }
  );

  const eliminated = new Set(getEliminatedTeams(gameDate));

  return PLAYERS.filter(
    (p) => p.ranking <= targetRanking && !conflictingTeams.has(p.team)
  )
    .map((p) => {
      const ownGame = SCHEDULE.find(
        (g) => g.date === gameDate && (g.team1 === p.team || g.team2 === p.team)
      );
      return {
        ...p,
        ownGame: ownGame
          ? {
              time: ownGame.time,
              opponent: ownGame.team1 === p.team ? ownGame.team2 : ownGame.team1,
            }
          : null,
        eliminated: eliminated.has(p.team),
      };
    })
    .sort((a, b) => b.ranking - a.ranking || a.name.localeCompare(b.name));
}
