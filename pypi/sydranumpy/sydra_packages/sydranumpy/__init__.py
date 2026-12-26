"""SydraNumPy — pure-Sydra package, carried by this distribution.

The real library is Sydra source (sydranumpy.syd next to this file); the
Sydra engine loads it on `import sydranumpy`. This module only exposes its
path for tooling. Importing it runs no Sydra code.
"""
import os as _os

__version__ = "0.1.0"
SYDRA_SOURCE = _os.path.join(_os.path.dirname(_os.path.abspath(__file__)),
                             "sydranumpy.syd")
