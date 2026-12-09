import React, { useState } from 'react';
import {
  Check,
  Code2,
  Copy,
  Download,
  Palette,
  Plus,
  RotateCcw,
  Store,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { DOCES_DA_MI_CONFIG, GENERATED_IMAGES, TEMPLATE_PRESETS } from '../data/presets';
import { MenuItem, StoreConfig } from '../types/store';
import { formatBRL } from '../utils/storeUtils';

interface TemplateStudioModalProps {
  config: StoreConfig;
  onChangeConfig: (next: StoreConfig) => void;
  onClose: () => void;
}

const COLOR_SWATCHES = [
  '#d61f3c', // Carmesim Confeitaria (Original)
  '#c2410c', // Terracota / Braseiro
  '#15803d', // Verde Botânico
  '#1d4ed8', // Azul Cobalto
  '#7c2d12', // Cacau / Café
  '#0f172a', // Grafite Editorial
];

export const TemplateStudioModal: React.FC<TemplateStudioModalProps> = ({
  config,
  onChangeConfig,
  onClose,
}) => {
  const [tab, setTab] = useState<'modelos' | 'identidade' | 'cardapio' | 'codigo'>('modelos');
  const [copiedJson, setCopiedJson] = useState(false);
  const [importText, setImportText] = useState('');
  const [importError, setImportError] = useState('');

  // Quick add product state
  const [newCatId, setNewCatId] = useState(config.categories[0]?.id || '');
  const [newItemName, setNewItemName] = useState('');
  const [newItemDesc, setNewItemDesc] = useState('');
  const [newItemPrice, setNewItemPrice] = useState('15');
  const [newCatName, setNewCatName] = useState('');

  const updateField = <K extends keyof StoreConfig>(key: K, value: StoreConfig[K]) => {
    onChangeConfig({ ...config, [key]: value });
  };

  const handleImageUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    target: 'coverImage' | 'logoImage',
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateField(target, reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddCategory = () => {
    if (!newCatName.trim()) return;
    const id = `cat-${Date.now()}`;
    onChangeConfig({
      ...config,
      categories: [
        ...config.categories,
        { id, name: newCatName.trim(), description: '', items: [] },
      ],
    });
    setNewCatId(id);
    setNewCatName('');
  };

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemName.trim()) return;
    const targetCatId = newCatId || config.categories[0]?.id;
    if (!targetCatId) return;

    const newItem: MenuItem = {
      id: `item-${Date.now()}`,
      name: newItemName.trim(),
      description: newItemDesc.trim() || 'Preparado artesanalmente sob encomenda.',
      price: Math.max(0, Number(newItemPrice.replace(',', '.')) || 0),
      image: GENERATED_IMAGES.copoMorango,
      motif: 'copo-morango',
    };

    onChangeConfig({
      ...config,
      categories: config.categories.map((cat) =>
        cat.id === targetCatId ? { ...cat, items: [...cat.items, newItem] } : cat,
      ),
    });

    setNewItemName('');
    setNewItemDesc('');
  };

  const handleRemoveItem = (catId: string, itemId: string) => {
    onChangeConfig({
      ...config,
      categories: config.categories.map((cat) =>
        cat.id === catId
          ? { ...cat, items: cat.items.filter((i) => i.id !== itemId) }
          : cat,
      ),
    });
  };

  const handleToggleItemFlag = (
    catId: string,
    itemId: string,
    flag: 'featured' | 'soldOut',
  ) => {
    onChangeConfig({
      ...config,
      categories: config.categories.map((cat) =>
        cat.id === catId
          ? {
              ...cat,
              items: cat.items.map((i) =>
                i.id === itemId ? { ...i, [flag]: !i[flag] } : i,
              ),
            }
          : cat,
      ),
    });
  };

  const handleCopyJson = () => {
    navigator.clipboard?.writeText(JSON.stringify(config, null, 2));
    setCopiedJson(true);
    setTimeout(() => setCopiedJson(false), 2000);
  };

  const handleDownloadJson = () => {
    const blob = new Blob([JSON.stringify(config, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${config.slug || 'modelo-loja'}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = () => {
    setImportError('');
    try {
      const parsed = JSON.parse(importText) as StoreConfig;
      if (!parsed.name || !Array.isArray(parsed.categories)) {
        setImportError('JSON inválido: precisa conter "name" e "categories".');
        return;
      }
      onChangeConfig(parsed);
      setImportText('');
      setTab('identidade');
    } catch {
      setImportError('Não foi possível ler o JSON. Verifique a sintaxe.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-[1px]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Editor de Modelo"
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-xl flex-col bg-white shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-4">
          <div>
            <h2 className="font-display text-lg font-bold text-neutral-900">
              Editor de Modelo
            </h2>
            <p className="text-xs text-neutral-500">
              Personalize ou clone este site para qualquer negócio em tempo real
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar editor"
            className="rounded-lg p-1.5 text-neutral-500 hover:bg-neutral-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="grid grid-cols-4 border-b border-neutral-200 bg-neutral-50 px-2 pt-2 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setTab('modelos')}
            className={`flex items-center justify-center gap-1.5 rounded-t-lg px-2 py-2.5 whitespace-nowrap ${
              tab === 'modelos'
                ? 'border-x border-t border-neutral-200 bg-white text-[var(--brand)]'
                : 'text-neutral-600 hover:text-neutral-900'
            }`}
          >
            <Store className="h-3.5 w-3.5" />
            Modelos
          </button>
          <button
            type="button"
            onClick={() => setTab('identidade')}
            className={`flex items-center justify-center gap-1.5 rounded-t-lg px-2 py-2.5 whitespace-nowrap ${
              tab === 'identidade'
                ? 'border-x border-t border-neutral-200 bg-white text-[var(--brand)]'
                : 'text-neutral-600 hover:text-neutral-900'
            }`}
          >
            <Palette className="h-3.5 w-3.5" />
            Identidade
          </button>
          <button
            type="button"
            onClick={() => setTab('cardapio')}
            className={`flex items-center justify-center gap-1.5 rounded-t-lg px-2 py-2.5 whitespace-nowrap ${
              tab === 'cardapio'
                ? 'border-x border-t border-neutral-200 bg-white text-[var(--brand)]'
                : 'text-neutral-600 hover:text-neutral-900'
            }`}
          >
            <Plus className="h-3.5 w-3.5" />
            Cardápio
          </button>
          <button
            type="button"
            onClick={() => setTab('codigo')}
            className={`flex items-center justify-center gap-1.5 rounded-t-lg px-2 py-2.5 whitespace-nowrap ${
              tab === 'codigo'
                ? 'border-x border-t border-neutral-200 bg-white text-[var(--brand)]'
                : 'text-neutral-600 hover:text-neutral-900'
            }`}
          >
            <Code2 className="h-3.5 w-3.5" />
            Exportar
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto p-5 text-sm">
          {tab === 'modelos' && (
            <div className="space-y-4">
              <p className="text-xs leading-relaxed text-neutral-600">
                Selecione um modelo pronto para testar a estrutura em diferentes segmentos ou
                restaure o padrão original de <strong>Paraíso dos Doces</strong>.
              </p>

              <div className="space-y-2.5">
                {TEMPLATE_PRESETS.map((preset) => {
                  const active = config.slug === preset.config.slug;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => onChangeConfig(preset.config)}
                      className={`flex w-full items-center justify-between rounded-2xl border p-4 text-left transition-colors ${
                        active
                          ? 'border-[var(--brand)] bg-[var(--brand-soft)]'
                          : 'border-neutral-200 bg-white hover:border-neutral-300'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-display text-sm font-bold text-white"
                          style={{ backgroundColor: preset.config.themeColor }}
                        >
                          {preset.config.logoText}
                        </span>
                        <div>
                          <p className="font-display font-bold text-neutral-900">
                            {preset.label}
                          </p>
                          <p className="text-xs text-neutral-500">
                            {preset.category} · {preset.config.categories.length} categorias
                          </p>
                        </div>
                      </div>
                      {active && (
                        <span className="text-xs font-semibold text-[var(--brand)]">Ativo</span>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="border-t border-neutral-200 pt-4">
                <button
                  type="button"
                  onClick={() => onChangeConfig(DOCES_DA_MI_CONFIG)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-neutral-200 bg-white px-4 py-2.5 text-xs font-semibold text-neutral-700 hover:bg-neutral-50"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Restaurar padrão original
                </button>
              </div>
            </div>
          )}

          {tab === 'identidade' && (
            <div className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-neutral-600">
                    Nome da loja
                  </label>
                  <input
                    type="text"
                    value={config.name}
                    onChange={(e) => updateField('name', e.target.value)}
                    className="mt-1 h-10 w-full rounded-xl border border-neutral-200 px-3 text-sm focus:border-[var(--brand)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-600">
                    Iniciais do logo (sem imagem)
                  </label>
                  <input
                    type="text"
                    maxLength={3}
                    value={config.logoText}
                    onChange={(e) => updateField('logoText', e.target.value)}
                    className="mt-1 h-10 w-full rounded-xl border border-neutral-200 px-3 text-sm focus:border-[var(--brand)] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-600">
                  Descrição curta
                </label>
                <textarea
                  rows={2}
                  value={config.description}
                  onChange={(e) => updateField('description', e.target.value)}
                  className="mt-1 w-full rounded-xl border border-neutral-200 p-3 text-sm focus:border-[var(--brand)] focus:outline-none"
                />
              </div>

              {/* Brand color */}
              <div>
                <label className="block text-xs font-semibold text-neutral-600">
                  Cor principal da marca
                </label>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  {COLOR_SWATCHES.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => updateField('themeColor', hex)}
                      aria-label={`Cor ${hex}`}
                      className={`h-8 w-8 rounded-lg border-2 transition-transform ${
                        config.themeColor.toLowerCase() === hex
                          ? 'scale-110 border-neutral-900'
                          : 'border-white shadow-xs'
                      }`}
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                  <input
                    type="color"
                    value={config.themeColor}
                    onChange={(e) => updateField('themeColor', e.target.value)}
                    aria-label="Escolher cor personalizada"
                    className="h-8 w-12 cursor-pointer rounded-lg border border-neutral-200 bg-white p-0.5"
                  />
                </div>
              </div>

              {/* Contact & Address */}
              <div className="grid gap-3 border-t border-neutral-100 pt-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-neutral-600">
                    WhatsApp (somente números)
                  </label>
                  <input
                    type="text"
                    value={config.whatsapp}
                    onChange={(e) => updateField('whatsapp', e.target.value)}
                    className="mt-1 h-10 w-full rounded-xl border border-neutral-200 px-3 text-sm focus:border-[var(--brand)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-600">Instagram</label>
                  <input
                    type="text"
                    value={config.instagram}
                    onChange={(e) => updateField('instagram', e.target.value)}
                    className="mt-1 h-10 w-full rounded-xl border border-neutral-200 px-3 text-sm focus:border-[var(--brand)] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-600">Endereço</label>
                <input
                  type="text"
                  value={config.address}
                  onChange={(e) => updateField('address', e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-neutral-200 px-3 text-sm focus:border-[var(--brand)] focus:outline-none"
                />
              </div>

              {/* Cover & Logo uploads */}
              <div className="grid gap-3 border-t border-neutral-100 pt-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-neutral-600">
                    Foto de capa
                  </label>
                  <div className="mt-1.5 flex items-center gap-2">
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2 text-xs font-semibold text-neutral-700 hover:bg-neutral-100">
                      <Upload className="h-3.5 w-3.5" />
                      Enviar imagem
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleImageUpload(e, 'coverImage')}
                        className="hidden"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => updateField('coverImage', GENERATED_IMAGES.coverDoces)}
                      className="text-xs text-neutral-500 hover:underline"
                    >
                      Padrão
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-600">
                    Logo personalizada
                  </label>
                  <div className="mt-1.5 flex items-center gap-2">
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2 text-xs font-semibold text-neutral-700 hover:bg-neutral-100">
                      <Upload className="h-3.5 w-3.5" />
                      Enviar logo
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleImageUpload(e, 'logoImage')}
                        className="hidden"
                      />
                    </label>
                    {config.logoImage && (
                      <button
                        type="button"
                        onClick={() => updateField('logoImage', undefined)}
                        className="text-xs text-red-600 hover:underline"
                      >
                        Remover
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Delivery toggles */}
              <div className="space-y-2 border-t border-neutral-100 pt-4">
                <p className="text-xs font-semibold text-neutral-600">Modalidades & Pagamento</p>
                <div className="flex flex-wrap gap-3 text-xs">
                  <label className="inline-flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={config.pickup.enabled}
                      onChange={(e) =>
                        updateField('pickup', { ...config.pickup, enabled: e.target.checked })
                      }
                      className="accent-[var(--brand)]"
                    />
                    Retirada no local
                  </label>
                  <label className="inline-flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={config.delivery.enabled}
                      onChange={(e) =>
                        updateField('delivery', { ...config.delivery, enabled: e.target.checked })
                      }
                      className="accent-[var(--brand)]"
                    />
                    Entrega ({formatBRL(config.delivery.fee)})
                  </label>
                  <label className="inline-flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={config.reelsEnabled}
                      onChange={(e) => updateField('reelsEnabled', e.target.checked)}
                      className="accent-[var(--brand)]"
                    />
                    Exibir vitrine de vídeos
                  </label>
                </div>
              </div>
            </div>
          )}

          {tab === 'cardapio' && (
            <div className="space-y-5">
              {/* Add Category */}
              <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-3.5">
                <p className="text-xs font-semibold text-neutral-700">Nova categoria</p>
                <div className="mt-2 flex gap-2">
                  <input
                    type="text"
                    value={newCatName}
                    onChange={(e) => setNewCatName(e.target.value)}
                    placeholder="Ex.: Bolos de Pote"
                    className="h-9 flex-1 rounded-xl border border-neutral-200 bg-white px-3 text-xs focus:border-[var(--brand)] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddCategory}
                    className="h-9 rounded-xl bg-neutral-900 px-3 text-xs font-semibold text-white"
                  >
                    Criar
                  </button>
                </div>
              </div>

              {/* Add Product */}
              <form
                onSubmit={handleAddItem}
                className="space-y-2.5 rounded-2xl border border-neutral-200 bg-white p-4"
              >
                <p className="text-xs font-bold text-neutral-900">Adicionar produto rápido</p>
                <div className="grid gap-2 sm:grid-cols-2">
                  <select
                    value={newCatId || config.categories[0]?.id || ''}
                    onChange={(e) => setNewCatId(e.target.value)}
                    className="h-9 rounded-xl border border-neutral-200 px-2.5 text-xs focus:border-[var(--brand)] focus:outline-none"
                  >
                    {config.categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={newItemPrice}
                    onChange={(e) => setNewItemPrice(e.target.value)}
                    placeholder="Preço (ex: 18,00)"
                    className="h-9 rounded-xl border border-neutral-200 px-3 text-xs focus:border-[var(--brand)] focus:outline-none"
                  />
                </div>
                <input
                  type="text"
                  value={newItemName}
                  onChange={(e) => setNewItemName(e.target.value)}
                  placeholder="Nome do produto"
                  className="h-9 w-full rounded-xl border border-neutral-200 px-3 text-xs focus:border-[var(--brand)] focus:outline-none"
                />
                <input
                  type="text"
                  value={newItemDesc}
                  onChange={(e) => setNewItemDesc(e.target.value)}
                  placeholder="Descrição curta dos ingredientes"
                  className="h-9 w-full rounded-xl border border-neutral-200 px-3 text-xs focus:border-[var(--brand)] focus:outline-none"
                />
                <button
                  type="submit"
                  className="w-full rounded-xl bg-[var(--brand)] py-2 text-xs font-semibold text-white hover:opacity-95"
                >
                  + Adicionar ao cardápio
                </button>
              </form>

              {/* Existing Items Management */}
              <div className="space-y-3">
                {config.categories.map((cat) => (
                  <div key={cat.id} className="rounded-2xl border border-neutral-200 bg-white p-3.5">
                    <p className="font-display text-xs font-bold text-neutral-900">
                      {cat.name} ({cat.items.length})
                    </p>
                    <div className="mt-2 divide-y divide-neutral-100">
                      {cat.items.map((it) => (
                        <div
                          key={it.id}
                          className="flex items-center justify-between gap-2 py-2 text-xs"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-semibold text-neutral-800">{it.name}</p>
                            <p className="text-neutral-500 tabular-nums">{formatBRL(it.price)}</p>
                          </div>
                          <div className="flex shrink-0 items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleToggleItemFlag(cat.id, it.id, 'featured')}
                              className={`rounded-md border px-2 py-1 text-[11px] font-medium ${
                                it.featured
                                  ? 'border-[var(--brand)] bg-[var(--brand-soft)] text-[var(--brand)]'
                                  : 'border-neutral-200 text-neutral-600'
                              }`}
                            >
                              Destaque
                            </button>
                            <button
                              type="button"
                              onClick={() => handleToggleItemFlag(cat.id, it.id, 'soldOut')}
                              className={`rounded-md border px-2 py-1 text-[11px] font-medium ${
                                it.soldOut
                                  ? 'border-red-300 bg-red-50 text-red-700'
                                  : 'border-neutral-200 text-neutral-600'
                              }`}
                            >
                              Esgotado
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRemoveItem(cat.id, it.id)}
                              aria-label={`Remover ${it.name}`}
                              className="rounded-md p-1 text-neutral-400 hover:bg-neutral-100 hover:text-red-600"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'codigo' && (
            <div className="space-y-4">
              <p className="text-xs leading-relaxed text-neutral-600">
                Exporte a configuração completa deste site em JSON para clonar novos catálogos
                rapidamente, ou cole um JSON exportado abaixo para carregar outra loja.
              </p>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleCopyJson}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[var(--brand)] px-4 py-2.5 text-xs font-semibold text-white"
                >
                  {copiedJson ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  {copiedJson ? 'JSON copiado' : 'Copiar JSON'}
                </button>
                <button
                  type="button"
                  onClick={handleDownloadJson}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-neutral-200 bg-white px-4 py-2.5 text-xs font-semibold text-neutral-800 hover:bg-neutral-50"
                >
                  <Download className="h-4 w-4" />
                  Baixar .json
                </button>
              </div>

              <div>
                <p className="mb-1 text-xs font-semibold text-neutral-600">
                  Pré-visualização do JSON atual
                </p>
                <pre className="max-h-48 overflow-auto rounded-xl border border-neutral-200 bg-neutral-950 p-3 font-mono text-[11px] text-neutral-200">
                  {JSON.stringify(config, null, 2)}
                </pre>
              </div>

              <div className="border-t border-neutral-200 pt-4">
                <label className="block text-xs font-semibold text-neutral-700">
                  Importar JSON de outro modelo
                </label>
                <textarea
                  rows={4}
                  value={importText}
                  onChange={(e) => setImportText(e.target.value)}
                  placeholder='Cole aqui o conteúdo JSON exportado...'
                  className="mt-1.5 w-full rounded-xl border border-neutral-200 p-3 font-mono text-xs focus:border-[var(--brand)] focus:outline-none"
                />
                {importError && <p className="mt-1 text-xs text-red-600">{importError}</p>}
                <button
                  type="button"
                  onClick={handleImportJson}
                  className="mt-2 rounded-xl bg-neutral-900 px-4 py-2 text-xs font-semibold text-white"
                >
                  Carregar modelo colado
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
