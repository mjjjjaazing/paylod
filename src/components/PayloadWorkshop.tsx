'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type { TabId } from '@/types/workshop';
import { WorkshopTabs } from './WorkshopTabs';
import { TransformTab } from './TransformTab';
import { DecoderTab } from './DecoderTab';
import { MutationLab } from './MutationLab';
import { TokenizerTab } from './TokenizerTab';
import { RecipesTab } from './RecipesTab';
import { EntropyHeatmapTab } from './EntropyHeatmapTab';
import { TokenBoundaryTab } from './TokenBoundaryTab';
import { FingerprintCardTab } from './FingerprintCardTab';
import { StegoComposerTab } from './StegoComposerTab';
import { ResponsibleUseDisclaimer } from './ResponsibleUseDisclaimer';

export function PayloadWorkshop() {
  const [activeTab, setActiveTab] = useState<TabId>('transform');

  return (
    <div className="space-y-8">
      {/* Disclaimer */}
      <ResponsibleUseDisclaimer />

      {/* Tabs */}
      <WorkshopTabs activeTab={activeTab} onTabChange={setActiveTab} />

      {/* Tab content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
        >
          {activeTab === 'transform' && <TransformTab />}
          {activeTab === 'decoder' && <DecoderTab />}
          {activeTab === 'mutation' && <MutationLab />}
          {activeTab === 'tokenizer' && <TokenizerTab />}
          {activeTab === 'recipes' && <RecipesTab />}
          {activeTab === 'entropy' && <EntropyHeatmapTab />}
          {activeTab === 'token-boundary' && <TokenBoundaryTab />}
          {activeTab === 'fingerprint' && <FingerprintCardTab />}
          {activeTab === 'stego' && <StegoComposerTab />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
