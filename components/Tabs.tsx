import React from 'react';

interface TabsProps {
  activeTab: 'generate' | 'edit';
  setActiveTab: (tab: 'generate' | 'edit') => void;
}

const Tabs: React.FC<TabsProps> = ({ activeTab, setActiveTab }) => {
  const getTabClass = (tabName: 'generate' | 'edit') => {
    return `w-1/2 py-3 px-4 text-center font-semibold rounded-lg transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-purple-500 ${
      activeTab === tabName
        ? 'bg-purple-600 text-white shadow-lg'
        : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
    }`;
  };

  return (
    <div className="flex max-w-md mx-auto bg-gray-800/50 rounded-lg p-1 border border-gray-700">
      <button onClick={() => setActiveTab('generate')} className={getTabClass('generate')}>
        Gerar Imagem
      </button>
      <button onClick={() => setActiveTab('edit')} className={getTabClass('edit')}>
        Editar Imagem
      </button>
    </div>
  );
};

export default Tabs;
