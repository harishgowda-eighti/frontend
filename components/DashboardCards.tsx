// DashbaordCards.tsx
import DashboardCard from './DashboardCard';

// Using more descriptive names for clarity
const external_severity_data = '2|9|22';
const external_internal_severity_data = '2|9|2';
const internal_severity_data = '2|9|22';

const external_asset_data = 'Asset 10,000/200000';
const external_internal_asset_data = 'Asset 5,000/10000';
const internal_asset_data = 'Asset 15,000/30000';

const DashbaordCards: React.FC = () => { // Add React.FC type for TSX
  return (
    <section className="py-8">
      <div className='container-xl lg:container m-auto px-4'>
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>

          {/* External Exposure Card */}
          <DashboardCard
            heading='External Exposure'
            variant='primary'
            href='/properties/external' // Changed 'link' to 'href' and adjusted path for Next.js pages
            tooltip="All vulnerabilities exposed to external attackers."
            extraHeading={external_asset_data}
          >
            <div className="flex justify-around items-center gap-4 text-xl font-semibold mt-4">
              {external_severity_data.split('|').map((severity, index) => (
                <span key={index} className="flex flex-col items-center">
                  <span className="text-white text-sm font-normal opacity-70">
                    {index === 0 ? 'Critcal' : index === 1 ? 'High' : 'Medium'}
                  </span>
                  {severity}
                </span>
              ))}
            </div>
          </DashboardCard>

          {/* External-Internal Card */}
          <DashboardCard
            heading='External-Internal'
            variant='accent'
            href='/properties/external-internal' // Changed 'link' to 'href' and adjusted path
            tooltip="Vulnerabilities exposed to the internal network from internet-facing assets."
            extraHeading={external_internal_asset_data}
          >
            <div className="flex justify-around items-center gap-4 text-xl font-semibold mt-4">
              {external_internal_severity_data.split('|').map((severity, index) => (
                <span key={index} className="flex flex-col items-center">
                   <span className="text-white text-sm font-normal opacity-70">
                   {index === 0 ? 'Critcal' : index === 1 ? 'High' : 'Medium'}
                  </span>
                  {severity}
                </span>
              ))}
            </div>
          </DashboardCard>

          {/* Internal Card */}
          <DashboardCard
            heading='Internal Exposure'
            variant='default'
            href='/properties/internal' // Changed 'link' to 'href' and adjusted path
            tooltip="All vulnerabilities exposed within the internal network."
            extraHeading={internal_asset_data}
          >
            <div className="flex justify-around items-center gap-4 text-xl font-semibold mt-4">
              {internal_severity_data.split('|').map((severity, index) => (
                <span key={index} className="flex flex-col items-center">
                   <span className="text-gray-500 text-sm font-normal">
                   {index === 0 ? 'Critcal' : index === 1 ? 'High' : 'Medium'}
                  </span>
                  {severity}
                </span>
              ))}
            </div>
          </DashboardCard>
        </div>
      </div>
    </section>
  );
};

export default DashbaordCards;