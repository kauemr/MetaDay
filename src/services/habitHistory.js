import { supabase } from '../lib/supabase.js';
import { statsHistoryStart } from '../lib/date.js';

export async function loadHabitHistory(reference) {
  if (!supabase) {
    return { data: null, error: new Error('O serviço de dados não está configurado.') };
  }

  const start = statsHistoryStart(reference);
  const rows = [];

  for (let offset = 0; ; offset += 1000) {
    const result = await supabase.from('habit_completions')
      .select('habit_id, completed_on')
      .gte('completed_on', start)
      .lte('completed_on', reference)
      .order('completed_on', { ascending: false })
      .range(offset, offset + 999);

    if (result.error) return result;
    rows.push(...(result.data || []));
    if (!result.data || result.data.length < 1000) break;
  }

  return { data: rows, error: null };
}
