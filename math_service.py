"""
Math Calculator Service with Science, Ancient Texts, and Symbols Integration
Combines mathematical calculations with scientific constants, ancient knowledge, and symbolic meanings
"""

import math
import re
from datetime import datetime

class MathService:
    def __init__(self):
        # Scientific constants
        self.constants = {
            'pi': math.pi,
            'π': math.pi,
            'e': math.e,
            'phi': (1 + math.sqrt(5)) / 2,  # Golden ratio
            'φ': (1 + math.sqrt(5)) / 2,
            'c': 299792458,  # Speed of light (m/s)
            'h': 6.62607015e-34,  # Planck constant
            'G': 6.67430e-11,  # Gravitational constant
            'avogadro': 6.02214076e23,  # Avogadro's number
            'boltzmann': 1.380649e-23,  # Boltzmann constant
        }
        
        # Sacred geometry and ancient numbers
        self.sacred_numbers = {
            108: "Sacred number in Hinduism and Buddhism - Sun's diameter/Earth diameter ratio",
            7: "Biblical perfection, chakras, ancient wonders",
            12: "Zodiac signs, months, disciples, tribes of Israel",
            3: "Trinity, dimensions, beginning-middle-end",
            9: "Completion, 3x3, nine realms in Norse mythology",
            40: "Biblical transformation period, flood duration",
            432: "Cosmic frequency, ancient tuning (432 Hz)",
            528: "DNA repair frequency, love frequency",
            144: "144,000 in revelations, 12x12",
            72: "Names of God, precession number",
            1.618: "Golden ratio φ - divine proportion in nature"
        }
        
        # Mathematical symbols and their meanings
        self.symbols = {
            '∞': 'Infinity - boundlessness, eternal cycle',
            '∑': 'Summation - total accumulation',
            '∫': 'Integration - area under curve, accumulation',
            '∂': 'Partial derivative - rate of change',
            '√': 'Square root - finding the base',
            '∛': 'Cube root - three-dimensional base',
            'Δ': 'Delta - change, difference',
            'Ω': 'Omega - end, resistance, angular velocity',
            'α': 'Alpha - beginning, first, fine structure constant',
            'β': 'Beta - second, velocity ratio',
            'γ': 'Gamma - third, Euler constant, photon',
            'θ': 'Theta - angle, potential temperature',
            'λ': 'Lambda - wavelength, eigenvalue',
            'μ': 'Mu - micro, mean, coefficient of friction',
            'σ': 'Sigma - standard deviation, stress',
            'τ': 'Tau - 2π, torque, proper time'
        }
    
    def calculate(self, expression):
        """
        Calculate mathematical expression with support for constants and functions
        """
        try:
            # Replace constants
            expr = expression.lower()
            
            # Replace ^ with ** for exponentiation
            expr = expr.replace('^', '**')
            
            for const_name, const_value in self.constants.items():
                expr = expr.replace(const_name, str(const_value))
            
            # Safe evaluation with math functions
            allowed_names = {
                'sin': math.sin, 'cos': math.cos, 'tan': math.tan,
                'asin': math.asin, 'acos': math.acos, 'atan': math.atan,
                'sinh': math.sinh, 'cosh': math.cosh, 'tanh': math.tanh,
                'log': math.log, 'log10': math.log10, 'log2': math.log2,
                'exp': math.exp, 'sqrt': math.sqrt, 'pow': pow,
                'abs': abs, 'ceil': math.ceil, 'floor': math.floor,
                'degrees': math.degrees, 'radians': math.radians,
                'factorial': math.factorial,
            }
            
            # Evaluate safely
            result = eval(expr, {"__builtins__": {}}, allowed_names)
            
            # Check if result is sacred/special
            sacred_meaning = self.get_sacred_meaning(result)
            
            return {
                'expression': expression,
                'result': result,
                'sacred_meaning': sacred_meaning,
                'timestamp': datetime.utcnow().isoformat()
            }
        
        except Exception as e:
            return {
                'expression': expression,
                'error': str(e),
                'timestamp': datetime.utcnow().isoformat()
            }
    
    def get_sacred_meaning(self, number):
        """Get sacred or ancient meaning of a number"""
        # Check exact matches
        if number in self.sacred_numbers:
            return self.sacred_numbers[number]
        
        # Check close approximations
        for sacred_num, meaning in self.sacred_numbers.items():
            if isinstance(sacred_num, (int, float)):
                if abs(number - sacred_num) < 0.1:
                    return f"Approximately {sacred_num}: {meaning}"
        
        # Check for patterns
        if number % 108 == 0:
            return f"Multiple of 108 (sacred Hindu number)"
        elif number % 12 == 0:
            return f"Multiple of 12 (completeness, zodiac)"
        elif number % 7 == 0:
            return f"Multiple of 7 (perfection, chakras)"
        
        return None
    
    def get_constant_info(self, constant_name):
        """Get information about a scientific constant"""
        const_info = {
            'pi': {
                'value': math.pi,
                'description': 'Ratio of circle circumference to diameter',
                'significance': 'Fundamental constant in geometry, appears in wave functions, circles, spheres'
            },
            'e': {
                'value': math.e,
                'description': "Euler's number, base of natural logarithm",
                'significance': 'Growth and decay processes, compound interest, probability'
            },
            'phi': {
                'value': (1 + math.sqrt(5)) / 2,
                'description': 'Golden ratio, divine proportion',
                'significance': 'Found in nature (spirals, flowers), art, architecture, human body proportions'
            },
            'c': {
                'value': 299792458,
                'description': 'Speed of light in vacuum (m/s)',
                'significance': 'Universal speed limit, E=mc², foundation of relativity'
            },
            'h': {
                'value': 6.62607015e-34,
                'description': 'Planck constant (J⋅s)',
                'significance': 'Quantum of action, foundation of quantum mechanics, E=hν'
            }
        }
        
        return const_info.get(constant_name.lower(), {
            'error': f'Constant {constant_name} not found'
        })
    
    def interpret_symbol(self, symbol):
        """Get meaning and usage of mathematical symbol"""
        return {
            'symbol': symbol,
            'meaning': self.symbols.get(symbol, 'Unknown symbol'),
            'timestamp': datetime.utcnow().isoformat()
        }
    
    def sacred_geometry_calculate(self, shape, dimension):
        """Calculate sacred geometry properties"""
        if shape == 'circle':
            return {
                'shape': 'circle',
                'radius': dimension,
                'diameter': dimension * 2,
                'circumference': 2 * math.pi * dimension,
                'area': math.pi * dimension ** 2,
                'meaning': 'Unity, wholeness, cycles, eternity'
            }
        elif shape == 'golden_rectangle':
            return {
                'shape': 'golden_rectangle',
                'width': dimension,
                'height': dimension * self.constants['phi'],
                'ratio': self.constants['phi'],
                'area': dimension * dimension * self.constants['phi'],
                'meaning': 'Divine proportion, harmony, beauty in nature'
            }
        elif shape == 'vesica_piscis':
            # Two overlapping circles
            return {
                'shape': 'vesica_piscis',
                'radius': dimension,
                'width': dimension,
                'height': dimension * math.sqrt(3),
                'meaning': 'Sacred feminine, Christ consciousness, creation, duality in unity'
            }
        else:
            return {'error': f'Unknown sacred shape: {shape}'}

math_service = MathService()
