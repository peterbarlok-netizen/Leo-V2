# IndexedDB adapter

The IndexedDB implementation will live here. Domain modules access persistence only through repository and storage contracts. Feature components must not call IndexedDB directly.