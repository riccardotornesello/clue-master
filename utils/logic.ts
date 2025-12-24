import { CellStatus, GridState, LogEntry, Player, Card } from '../types';

/**
 * Calculates the knowledge grid based on the history of hypotheses and manual overrides.
 * Uses an iterative approach to resolve second-order deductions.
 */
export const calculateGrid = (
  players: Player[],
  cards: Card[],
  history: LogEntry[],
  overrides: GridState = {}
): GridState => {
  // 1. Initialize empty grid
  const grid: GridState = {};
  
  // Create an entry for every player and card, default to UNKNOWN
  players.forEach(p => {
    grid[p.id] = {};
    cards.forEach(c => {
      grid[p.id][c.id] = CellStatus.UNKNOWN;
    });
  });

  // 2. Apply Manual Overrides (Base Truth)
  // We apply these first.
  Object.entries(overrides).forEach(([pId, cardMap]) => {
    if (!grid[pId]) return; 
    Object.entries(cardMap).forEach(([cId, status]) => {
       grid[pId][cId] = status;
    });
  });

  if (players.length < 2) return grid;

  // 3. Apply "Pass" Logic (Absolute Negatives)
  // If a player passed a turn, they definitely do not have any of the 3 cards.
  history.forEach(entry => {
    const { askerId, responderId, suspectId, weaponId, roomId } = entry;

    const sortedPlayers = [...players].sort((a, b) => a.order - b.order);
    const askerIndex = sortedPlayers.findIndex(p => p.id === askerId);
    
    if (askerIndex === -1) return;

    const cardsInvolved = [suspectId, weaponId, roomId];

    // Determine the range of players who passed
    let endIndex = askerIndex; 
    if (responderId) {
      const responderIndex = sortedPlayers.findIndex(p => p.id === responderId);
      if (responderIndex !== -1) endIndex = responderIndex;
    }

    let currentIndex = (askerIndex + 1) % sortedPlayers.length;
    
    // Loop through everyone between Asker and Responder (or back to Asker if no one showed)
    while (currentIndex !== endIndex) {
      const passedPlayer = sortedPlayers[currentIndex];
      
      cardsInvolved.forEach(cardId => {
         // Only mark negative if user hasn't manually forced it to HAS (contradiction check)
         if (grid[passedPlayer.id][cardId] !== CellStatus.HAS) {
           grid[passedPlayer.id][cardId] = CellStatus.DOES_NOT_HAVE;
         }
      });

      currentIndex = (currentIndex + 1) % sortedPlayers.length;
    }
  });

  // 4. Iterative Deduction Loop
  // We loop until the grid stabilizes.
  
  let changed = true;
  let iterations = 0;
  const MAX_ITERATIONS = 20;

  while (changed && iterations < MAX_ITERATIONS) {
      changed = false;
      iterations++;

      // A. Column Logic (Exclusivity): If Player P HAS Card C, no one else has Card C.
      cards.forEach(c => {
          let ownerId: string | null = null;
          
          // Check if anyone has it (Prioritize Manual HAS over DEDUCED_HAS)
          players.forEach(p => {
              if (grid[p.id][c.id] === CellStatus.HAS) {
                  ownerId = p.id;
              }
          });
          
          if (!ownerId) {
             players.forEach(p => {
                if (grid[p.id][c.id] === CellStatus.DEDUCED_HAS) {
                    ownerId = p.id;
                }
             });
          }

          if (ownerId) {
              players.forEach(p => {
                  if (p.id !== ownerId) {
                      // Do not overwrite manual HAS. 
                      // If it's already DOES_NOT_HAVE, no change needed.
                      // If it's DEDUCED_HAS, this implies a contradiction or correction, so we overwrite.
                      if (grid[p.id][c.id] !== CellStatus.HAS && grid[p.id][c.id] !== CellStatus.DOES_NOT_HAVE) {
                          grid[p.id][c.id] = CellStatus.DOES_NOT_HAVE;
                          changed = true;
                      }
                  }
              });
          }
      });

      // B. Triplet Logic (Constraint): If Responder showed [A,B,C], they must have at least one.
      // If two are DOES_NOT_HAVE, the third MUST be HAS (or DEDUCED_HAS).
      history.forEach(entry => {
          if (!entry.responderId) return;

          const cardIds = [entry.suspectId, entry.weaponId, entry.roomId];
          const statuses = cardIds.map(id => grid[entry.responderId!][id]);

          // If we already know they have one of these, this clue is "satisfied".
          if (statuses.includes(CellStatus.HAS) || statuses.includes(CellStatus.DEDUCED_HAS)) return;

          // Count how many are strictly impossible
          const impossibleCount = statuses.filter(s => s === CellStatus.DOES_NOT_HAVE).length;

          if (impossibleCount === 2) {
              // We found a deduction! One card remains possible, so it MUST be the one shown.
              const targetIndex = statuses.findIndex(s => s !== CellStatus.DOES_NOT_HAVE);
              
              if (targetIndex !== -1) {
                  const cardToMark = cardIds[targetIndex];
                  // Mark it as DEDUCED_HAS (Yellow) unless manually set
                  if (grid[entry.responderId!][cardToMark] === CellStatus.UNKNOWN) {
                      grid[entry.responderId!][cardToMark] = CellStatus.DEDUCED_HAS;
                      changed = true;
                  }
              }
          }
      });
  }

  return grid;
};