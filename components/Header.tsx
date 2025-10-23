import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="py-6 text-center">
      <h1 className="text-4xl md:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600">
        Estúdio de Imagens IA
      </h1>
      <p className="mt-2 text-lg text-gray-300">
        Crie e edite imagens com o poder da IA generativa.
      </p>
    </header>
  );
};

export default Header;
