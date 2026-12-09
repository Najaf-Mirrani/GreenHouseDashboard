import { dewPoint, humidityDeficit, vpd } from './conditions';

// The design shows 20.8 °C at 87 % RH as: VPD 0.32 kPa, deficit 2.4 g/m³, dew point 18.6 °C.
describe('psychrometrics', () => {
  it('matches the values in the design', () => {
    expect(vpd(20.8, 87)).toBeCloseTo(0.32, 2);
    expect(humidityDeficit(20.8, 87)).toBeCloseTo(2.4, 1);
    expect(dewPoint(20.8, 87)).toBeCloseTo(18.6, 1);
  });
});
