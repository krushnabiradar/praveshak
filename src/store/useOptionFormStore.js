import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { choiceAPI } from '../api/apiClient';

const syncToServer = async (choices) => {
  try {
    await choiceAPI.save(choices);
  } catch (e) {
    // Background sync - fail silently if not logged in
  }
};

export const useOptionFormStore = create(
  persist(
    (set, get) => ({
      choices: [],

      addChoice: (item) => {
        const { choices } = get();
        if (choices.some(c => c.choiceCode === item.choiceCode)) return false;
        
        const newChoice = {
          ...item,
          priority: choices.length + 1
        };
        
        const updated = [...choices, newChoice];
        set({ choices: updated });
        syncToServer(updated);
        return true;
      },

      removeChoice: (choiceCode) => {
        const { choices } = get();
        const filtered = choices
          .filter(c => c.choiceCode !== choiceCode)
          .map((c, idx) => ({ ...c, priority: idx + 1 }));
        set({ choices: filtered });
        syncToServer(filtered);
      },

      reorderChoices: (fromIndex, toIndex) => {
        const { choices } = get();
        const updated = [...choices];
        const [moved] = updated.splice(fromIndex, 1);
        updated.splice(toIndex, 0, moved);
        const reindexed = updated.map((c, idx) => ({ ...c, priority: idx + 1 }));
        set({ choices: reindexed });
        syncToServer(reindexed);
      },

      moveUp: (index) => {
        if (index <= 0) return;
        get().reorderChoices(index, index - 1);
      },

      moveDown: (index) => {
        const { choices } = get();
        if (index >= choices.length - 1) return;
        get().reorderChoices(index, index + 1);
      },

      clearChoices: () => {
        set({ choices: [] });
        syncToServer([]);
      },

      isChoiceAdded: (choiceCode) => {
        return get().choices.some(c => c.choiceCode === choiceCode);
      },

      setChoices: (newChoices) => {
        const reindexed = newChoices.map((c, idx) => ({ ...c, priority: idx + 1 }));
        set({ choices: reindexed });
        syncToServer(reindexed);
      }
    }),
    {
      name: 'praveshak_option_form_choices_v1'
    }
  )
);
